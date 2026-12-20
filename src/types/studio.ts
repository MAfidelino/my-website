import type { Timestamp } from 'firebase/firestore';

export type ServiceCategory = 'tattoo' | 'piercing';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type SlotStatus = 'booked' | 'blocked';
export type NotificationType =
  | 'booking_submitted'
  | 'booking_confirmed'
  | 'booking_cancelled'
  | 'booking_completed';

// Validation constants synced verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  TIME_PATTERN: /^\d{2}:\d{2}$/,
  REF_PATTERN: /^[A-Z0-9-]+$/,
  MAX_IMAGE_DATA_LENGTH: 600000,
  MAX_REF_IMAGE_LENGTH: 650000,
  MAX_NAME_LENGTH: 100,
  MAX_EMAIL_LENGTH: 160,
  MAX_PHONE_LENGTH: 40,
  MAX_NOTES_LENGTH: 1200,
  MAX_PLACEMENT_LENGTH: 120,
  MAX_SPECIALTIES: 8,
} as const;

export interface Artist {
  id: string;
  name: string;
  role: string;
  bio?: string;
  specialties?: string[];
  imageUrl?: string;
  experience?: string;
  instagramHandle?: string;
  isActive: boolean;
  workingDays: number[]; // 0=Sun..6=Sat
  startHour: number;
  endHour: number;
  slotDurationMinutes: number;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface StudioService {
  id: string;
  category: ServiceCategory;
  name: string;
  description?: string;
  priceMin: number;
  priceMax: number;
  priceLabel: string;
  durationMinutes: number;
  imageUrl?: string;
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: ServiceCategory;
  style: string;
  artistId?: string;
  artistName: string;
  imageUrl: string;
  description?: string;
  sessionTime?: string;
  isFeatured?: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface BlockedSlot {
  slotId: string;
  artistId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: SlotStatus;
  bookingId?: string;
  createdAt?: Timestamp | string;
}

export interface Booking {
  id: string;
  referenceCode: string;
  ownerUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  serviceCategory: ServiceCategory;
  artistId: string;
  artistName: string;
  date: string;
  time: string;
  slotId: string;
  priceEstimate: string;
  placement?: string;
  notes?: string;
  hasReferenceImage: boolean;
  referenceImageName?: string;
  status: BookingStatus;
  adminNotes?: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface BookingReference {
  bookingId: string;
  ownerUid: string;
  imageName: string;
  imageData: string;
  createdAt?: Timestamp | string;
}

export interface CustomerRecord {
  uid: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
  lastBookingDate?: string;
  totalBookings: number;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface StudioNotification {
  id: string;
  recipientUid: string;
  bookingId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt?: Timestamp | string;
}

export interface StudioProfile {
  studioName: string;
  tagline: string;
  aboutHeadline: string;
  aboutStory: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  facebookUrl: string;
  instagramHandle?: string;
  hoursText: string;
  depositNote?: string;
  updatedAt?: Timestamp | string;
}

export function buildSlotId(artistId: string, date: string, time: string): string {
  return `${artistId}_${date}_${time.replace(':', '')}`;
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugifyId(text: string): string {
  const clean = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return clean || generateSafeId('item');
}

export function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'GTY-';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generateArtistSlots(artist: Artist): string[] {
  const slots: string[] = [];
  const startMinutes = artist.startHour * 60;
  const endMinutes = artist.endHour * 60;
  const step = Math.max(30, artist.slotDurationMinutes || 60);

  for (let m = startMinutes; m + step <= endMinutes; m += step) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
  }
  return slots;
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDateReadable(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimestamp(ts?: Timestamp | string): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'string') {
    const dt = new Date(ts);
    return Number.isNaN(dt.getTime())
      ? ts
      : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return 'Just now';
}
