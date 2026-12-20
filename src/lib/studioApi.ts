import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { UserInfo } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_ARTISTS,
  DEFAULT_GALLERY,
  DEFAULT_SERVICES,
  DEFAULT_STUDIO_PROFILE,
} from '../data/seedData';
import {
  buildSlotId,
  generateReferenceCode,
  generateSafeId,
  LIMITS,
  type Artist,
  type BlockedSlot,
  type Booking,
  type BookingReference,
  type BookingStatus,
  type CustomerRecord,
  type GalleryItem,
  type NotificationType,
  type StudioNotification,
  type StudioProfile,
  type StudioService,
} from '../types/studio';

function sortByDateDesc<T extends { createdAt?: unknown; date?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const aMs =
      a.createdAt && typeof (a.createdAt as { toMillis?: () => number }).toMillis === 'function'
        ? (a.createdAt as { toMillis: () => number }).toMillis()
        : 0;
    const bMs =
      b.createdAt && typeof (b.createdAt as { toMillis?: () => number }).toMillis === 'function'
        ? (b.createdAt as { toMillis: () => number }).toMillis()
        : 0;
    if (aMs !== bMs) return bMs - aMs;
    return (b.date || '').localeCompare(a.date || '');
  });
}

function isOfflineOrUnavailableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: unknown }).code;
  const message = error instanceof Error ? error.message : String(error);
  return (
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    message.includes('the client is offline') ||
    message.includes('Could not reach Cloud Firestore backend') ||
    message.includes('network-request-failed')
  );
}

// ---------- Public Catalog Reads ----------

export async function fetchStudioProfile(): Promise<StudioProfile> {
  const path = 'studioSettings/profile';
  try {
    const snap = await getDoc(doc(db, 'studioSettings', 'profile'));
    if (snap.exists()) {
      return snap.data() as StudioProfile;
    }
    return DEFAULT_STUDIO_PROFILE;
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      console.warn('Firestore temporarily unreachable; using default studio profile.');
      return DEFAULT_STUDIO_PROFILE;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchArtists(includeInactive = false): Promise<{ items: Artist[]; isSeeded: boolean }> {
  const path = 'artists';
  try {
    const q = includeInactive
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('isActive', '==', true), limit(50));
    const snap = await getDocs(q);
    if (snap.empty && !includeInactive) {
      return { items: DEFAULT_ARTISTS, isSeeded: false };
    }
    return {
      items: snap.docs.map((d) => d.data() as Artist),
      isSeeded: !snap.empty,
    };
  } catch (error) {
    if (isOfflineOrUnavailableError(error) && !includeInactive) {
      return { items: DEFAULT_ARTISTS, isSeeded: false };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchServices(includeInactive = false): Promise<{ items: StudioService[]; isSeeded: boolean }> {
  const path = 'services';
  try {
    const q = includeInactive
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('isActive', '==', true), limit(100));
    const snap = await getDocs(q);
    if (snap.empty && !includeInactive) {
      return { items: DEFAULT_SERVICES, isSeeded: false };
    }
    return {
      items: snap.docs.map((d) => d.data() as StudioService),
      isSeeded: !snap.empty,
    };
  } catch (error) {
    if (isOfflineOrUnavailableError(error) && !includeInactive) {
      return { items: DEFAULT_SERVICES, isSeeded: false };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchGallery(): Promise<{ items: GalleryItem[]; isSeeded: boolean }> {
  const path = 'gallery';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', ['tattoo', 'piercing']),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_GALLERY, isSeeded: false };
    }
    return {
      items: sortByDateDesc(snap.docs.map((d) => d.data() as GalleryItem)),
      isSeeded: true,
    };
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      return { items: DEFAULT_GALLERY, isSeeded: false };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchBlockedSlots(artistId?: string, date?: string): Promise<BlockedSlot[]> {
  const path = 'blockedSlots';
  try {
    const clauses = [where('status', 'in', ['booked', 'blocked'])];
    if (artistId) clauses.push(where('artistId', '==', artistId));
    if (date) clauses.push(where('date', '==', date));
    const q = query(collection(db, path), ...clauses, limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BlockedSlot);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------- Booking Creation (Atomic Double-Booking Prevention) ----------

export interface CreateBookingInput {
  ownerUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  service: StudioService;
  artist: Artist;
  date: string;
  time: string;
  placement?: string;
  notes?: string;
  referenceImage?: { dataUrl: string; name: string } | null;
}

export async function createBookingAtomic(input: CreateBookingInput): Promise<Booking> {
  const cleanName = input.customerName.trim().slice(0, LIMITS.MAX_NAME_LENGTH);
  const cleanEmail = input.customerEmail.trim().slice(0, LIMITS.MAX_EMAIL_LENGTH);
  const cleanPhone = input.customerPhone.trim().slice(0, LIMITS.MAX_PHONE_LENGTH);
  const cleanPlacement = (input.placement || '').trim().slice(0, LIMITS.MAX_PLACEMENT_LENGTH);
  const cleanNotes = (input.notes || '').trim().slice(0, LIMITS.MAX_NOTES_LENGTH);

  if (cleanName.length < 2) throw new Error('Please enter your full name.');
  if (cleanPhone.length < 6) throw new Error('Please enter a valid contact phone number.');
  if (!LIMITS.DATE_PATTERN.test(input.date)) throw new Error('Please select a valid appointment date.');
  if (!LIMITS.TIME_PATTERN.test(input.time)) throw new Error('Please select a valid time slot.');

  const bookingId = generateSafeId('bk');
  const notificationId = generateSafeId('ntf');
  const referenceCode = generateReferenceCode();
  const slotId = buildSlotId(input.artist.id, input.date, input.time);

  const slotRef = doc(db, 'blockedSlots', slotId);
  const bookingRef = doc(db, 'bookings', bookingId);
  const customerRef = doc(db, 'customers', input.ownerUid);
  const notifRef = doc(db, 'notifications', notificationId);
  const refImgDoc = input.referenceImage ? doc(db, 'bookingRefs', bookingId) : null;

  try {
    await runTransaction(db, async (tx) => {
      // Strictly verify the slot is NOT already booked or blocked
      const existingSlot = await tx.get(slotRef);
      if (existingSlot.exists()) {
        throw new Error('SLOT_TAKEN');
      }

      const existingCustomer = await tx.get(customerRef);

      tx.set(slotRef, {
        slotId,
        artistId: input.artist.id,
        date: input.date,
        time: input.time,
        status: 'booked',
        bookingId,
        createdAt: serverTimestamp(),
      });

      const bookingPayload: Record<string, unknown> = {
        id: bookingId,
        referenceCode,
        ownerUid: input.ownerUid,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        serviceId: input.service.id,
        serviceName: input.service.name.slice(0, 120),
        serviceCategory: input.service.category,
        artistId: input.artist.id,
        artistName: input.artist.name.slice(0, 100),
        date: input.date,
        time: input.time,
        slotId,
        priceEstimate: input.service.priceLabel.slice(0, 60),
        placement: cleanPlacement,
        notes: cleanNotes,
        hasReferenceImage: Boolean(input.referenceImage),
        referenceImageName: input.referenceImage ? input.referenceImage.name.slice(0, 160) : '',
        status: 'pending' as BookingStatus,
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      tx.set(bookingRef, bookingPayload);

      if (refImgDoc && input.referenceImage) {
        if (input.referenceImage.dataUrl.length > LIMITS.MAX_REF_IMAGE_LENGTH) {
          throw new Error('Reference image is too large.');
        }
        tx.set(refImgDoc, {
          bookingId,
          ownerUid: input.ownerUid,
          imageName: input.referenceImage.name.slice(0, 160),
          imageData: input.referenceImage.dataUrl,
          createdAt: serverTimestamp(),
        });
      }

      if (existingCustomer.exists()) {
        const current = existingCustomer.data() as CustomerRecord;
        tx.update(customerRef, {
          name: cleanName,
          phone: cleanPhone,
          lastBookingDate: input.date,
          totalBookings: (current.totalBookings || 0) + 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(customerRef, {
          uid: input.ownerUid,
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          notes: '',
          lastBookingDate: input.date,
          totalBookings: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(notifRef, {
        id: notificationId,
        recipientUid: input.ownerUid,
        bookingId,
        title: `Request received (${referenceCode})`,
        message: `Your ${input.service.name} request with ${input.artist.name} on ${input.date} at ${input.time} is awaiting studio confirmation.`,
        type: 'booking_submitted' as NotificationType,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    });

    return {
      id: bookingId,
      referenceCode,
      ownerUid: input.ownerUid,
      customerName: cleanName,
      customerEmail: cleanEmail,
      customerPhone: cleanPhone,
      serviceId: input.service.id,
      serviceName: input.service.name,
      serviceCategory: input.service.category,
      artistId: input.artist.id,
      artistName: input.artist.name,
      date: input.date,
      time: input.time,
      slotId,
      priceEstimate: input.service.priceLabel,
      placement: cleanPlacement,
      notes: cleanNotes,
      hasReferenceImage: Boolean(input.referenceImage),
      referenceImageName: input.referenceImage?.name || '',
      status: 'pending',
      adminNotes: '',
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLOT_TAKEN') {
      throw new Error('This time slot was just reserved by another client. Please choose a different time.');
    }
    handleFirestoreError(error, OperationType.WRITE, 'bookings');
  }
}

export async function fetchUserBookings(uid: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(100));
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => d.data() as Booking));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBookings(): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => d.data() as Booking));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchBookingReference(bookingId: string): Promise<BookingReference | null> {
  const path = `bookingRefs/${bookingId}`;
  try {
    const snap = await getDoc(doc(db, 'bookingRefs', bookingId));
    return snap.exists() ? (snap.data() as BookingReference) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function cancelBookingByCustomer(booking: Booking): Promise<void> {
  const path = `bookings/${booking.id}`;
  try {
    await runTransaction(db, async (tx) => {
      const bRef = doc(db, 'bookings', booking.id);
      const sRef = doc(db, 'blockedSlots', booking.slotId);
      const slotSnap = await tx.get(sRef);

      tx.update(bRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      if (slotSnap.exists()) {
        tx.delete(sRef);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Notifications ----------

export async function fetchUserNotifications(uid: string): Promise<StudioNotification[]> {
  const path = 'notifications';
  try {
    const q = query(collection(db, path), where('recipientUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return sortByDateDesc(snap.docs.map((d) => d.data() as StudioNotification));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  const path = `notifications/${id}`;
  try {
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------- Admin Mutations ----------

export async function updateBookingStatusAsAdmin(
  booking: Booking,
  status: BookingStatus,
  adminNotes: string
): Promise<void> {
  const path = `bookings/${booking.id}`;
  const notifId = generateSafeId('ntf');
  try {
    await runTransaction(db, async (tx) => {
      const bRef = doc(db, 'bookings', booking.id);
      const sRef = doc(db, 'blockedSlots', booking.slotId);
      const nRef = doc(db, 'notifications', notifId);
      const slotSnap = await tx.get(sRef);

      tx.update(bRef, {
        status,
        adminNotes: adminNotes.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      });

      // Release slot on cancel; re-lock only if still free when moving from cancelled -> active
      if (status === 'cancelled' && slotSnap.exists()) {
        tx.delete(sRef);
      } else if (
        booking.status === 'cancelled' &&
        (status === 'pending' || status === 'confirmed') &&
        !slotSnap.exists()
      ) {
        tx.set(sRef, {
          slotId: booking.slotId,
          artistId: booking.artistId,
          date: booking.date,
          time: booking.time,
          status: 'booked',
          bookingId: booking.id,
          createdAt: serverTimestamp(),
        });
      }

      const typeMap: Record<BookingStatus, NotificationType> = {
        pending: 'booking_submitted',
        confirmed: 'booking_confirmed',
        completed: 'booking_completed',
        cancelled: 'booking_cancelled',
      };
      const titleMap: Record<BookingStatus, string> = {
        pending: `Updated to pending (${booking.referenceCode})`,
        confirmed: `Appointment confirmed (${booking.referenceCode})`,
        completed: `Session completed (${booking.referenceCode})`,
        cancelled: `Appointment cancelled (${booking.referenceCode})`,
      };
      const msgMap: Record<BookingStatus, string> = {
        pending: `Your appointment request for ${booking.date} at ${booking.time} is under review.`,
        confirmed: `Your ${booking.serviceName} session with ${booking.artistName} on ${booking.date} at ${booking.time} is confirmed.${adminNotes.trim() ? ` Note: ${adminNotes.trim().slice(0, 160)}` : ''}`,
        completed: `Thank you for visiting GUATYES for your ${booking.serviceName}. Reach out anytime for aftercare questions.`,
        cancelled: `Your appointment for ${booking.date} at ${booking.time} has been cancelled and the slot released.${adminNotes.trim() ? ` Note: ${adminNotes.trim().slice(0, 160)}` : ''}`,
      };

      tx.set(nRef, {
        id: notifId,
        recipientUid: booking.ownerUid,
        bookingId: booking.id,
        title: titleMap[status].slice(0, 120),
        message: msgMap[status].slice(0, 500),
        type: typeMap[status],
        isRead: false,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleAdminBlockedSlot(
  artistId: string,
  date: string,
  time: string,
  existingSlot?: BlockedSlot
): Promise<void> {
  const slotId = buildSlotId(artistId, date, time);
  const path = `blockedSlots/${slotId}`;
  try {
    if (existingSlot) {
      await deleteDoc(doc(db, 'blockedSlots', slotId));
    } else {
      await setDoc(doc(db, 'blockedSlots', slotId), {
        slotId,
        artistId,
        date,
        time,
        status: 'blocked',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveArtist(artist: Artist, isNew: boolean): Promise<void> {
  const path = `artists/${artist.id}`;
  try {
    const base = {
      id: artist.id,
      name: artist.name.trim().slice(0, 100),
      role: artist.role.trim().slice(0, 100),
      bio: (artist.bio || '').trim().slice(0, 1000),
      specialties: (artist.specialties || []).slice(0, 8),
      imageUrl: (artist.imageUrl || '').slice(0, LIMITS.MAX_IMAGE_DATA_LENGTH),
      experience: (artist.experience || '').trim().slice(0, 60),
      instagramHandle: (artist.instagramHandle || '').trim().slice(0, 80),
      isActive: Boolean(artist.isActive),
      workingDays: artist.workingDays.slice(0, 7),
      startHour: Number(artist.startHour),
      endHour: Number(artist.endHour),
      slotDurationMinutes: Number(artist.slotDurationMinutes),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'artists', artist.id), { ...base, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'artists', artist.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteArtist(id: string): Promise<void> {
  const path = `artists/${id}`;
  try {
    await deleteDoc(doc(db, 'artists', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveService(service: StudioService, isNew: boolean): Promise<void> {
  const path = `services/${service.id}`;
  try {
    const base = {
      id: service.id,
      category: service.category,
      name: service.name.trim().slice(0, 120),
      description: (service.description || '').trim().slice(0, 800),
      priceMin: Math.max(0, Number(service.priceMin)),
      priceMax: Math.max(Number(service.priceMin), Number(service.priceMax)),
      priceLabel: service.priceLabel.trim().slice(0, 60),
      durationMinutes: Math.min(720, Math.max(15, Number(service.durationMinutes))),
      imageUrl: (service.imageUrl || '').slice(0, LIMITS.MAX_IMAGE_DATA_LENGTH),
      isFeatured: Boolean(service.isFeatured),
      isActive: Boolean(service.isActive),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'services', service.id), { ...base, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'services', service.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryItem(item: GalleryItem, isNew: boolean): Promise<void> {
  const path = `gallery/${item.id}`;
  try {
    const base: Record<string, unknown> = {
      id: item.id,
      title: item.title.trim().slice(0, 120),
      category: item.category,
      style: item.style.trim().slice(0, 80),
      artistName: item.artistName.trim().slice(0, 100),
      imageUrl: item.imageUrl.slice(0, LIMITS.MAX_IMAGE_DATA_LENGTH),
      description: (item.description || '').trim().slice(0, 600),
      sessionTime: (item.sessionTime || '').trim().slice(0, 60),
      isFeatured: Boolean(item.isFeatured),
      updatedAt: serverTimestamp(),
    };
    if (item.artistId) base.artistId = item.artistId;
    if (isNew) {
      await setDoc(doc(db, 'gallery', item.id), { ...base, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'gallery', item.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllCustomers(): Promise<CustomerRecord[]> {
  const path = 'customers';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CustomerRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateCustomerNotes(uid: string, notes: string): Promise<void> {
  const path = `customers/${uid}`;
  try {
    await updateDoc(doc(db, 'customers', uid), {
      notes: notes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveStudioProfile(profile: StudioProfile): Promise<void> {
  const path = 'studioSettings/profile';
  try {
    await setDoc(doc(db, 'studioSettings', 'profile'), {
      studioName: profile.studioName.trim().slice(0, 80),
      tagline: profile.tagline.trim().slice(0, 200),
      aboutHeadline: profile.aboutHeadline.trim().slice(0, 180),
      aboutStory: profile.aboutStory.trim().slice(0, 2000),
      address: profile.address.trim().slice(0, 240),
      city: profile.city.trim().slice(0, 120),
      phone: profile.phone.trim().slice(0, 60),
      email: profile.email.trim().slice(0, 160),
      facebookUrl: profile.facebookUrl.trim().slice(0, 240),
      instagramHandle: (profile.instagramHandle || '').trim().slice(0, 80),
      hoursText: profile.hoursText.trim().slice(0, 160),
      depositNote: (profile.depositNote || '').trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Explicit admin action to seed the initial GUATYES catalog (never runs on mount!)
export async function seedDefaultStudioCatalog(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const artist of DEFAULT_ARTISTS) {
      batch.set(doc(db, 'artists', artist.id), {
        ...artist,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const service of DEFAULT_SERVICES) {
      batch.set(doc(db, 'services', service.id), {
        ...service,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of DEFAULT_GALLERY) {
      batch.set(doc(db, 'gallery', item.id), {
        ...item,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'studioSettings', 'profile'), {
      ...DEFAULT_STUDIO_PROFILE,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_catalog');
  }
}

export async function checkIsAdminUser(user: UserInfo | null): Promise<boolean> {
  if (!user) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}
