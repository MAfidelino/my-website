import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  LogOut,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  buildSlotId,
  formatDateReadable,
  formatTime12h,
  formatTimestamp,
  generateArtistSlots,
  type Artist,
  type BlockedSlot,
  type Booking,
  type BookingStatus,
  type StudioNotification,
  type StudioService,
} from '../types/studio';
import {
  cancelBookingByCustomer,
  createBookingAtomic,
  fetchBlockedSlots,
  fetchBookingReference,
  fetchUserBookings,
  fetchUserNotifications,
  markNotificationRead,
} from '../lib/studioApi';
import { compressImageToDataUrl } from '../lib/imageUtils';
import { signInWithGoogle, signOutStudio } from '../lib/firebase';

const STATUS_META: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: 'Pending Review', className: 'text-amber-400' },
  confirmed: { label: 'Confirmed', className: 'text-emerald-400' },
  completed: { label: 'Completed', className: 'text-[#F3F1ED]' },
  cancelled: { label: 'Cancelled', className: 'text-rose-400' },
};

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface BookingSectionProps {
  artists: Artist[];
  services: StudioService[];
  user: User | null;
  authReady: boolean;
  depositNote?: string;
  preselectedServiceId?: string;
  preselectedArtistId?: string;
  preselectedNote?: string;
  onClearPreselection: () => void;
  onOpenAdmin?: () => void;
  isAdmin: boolean;
}

export function BookingSection({
  artists,
  services,
  user,
  authReady,
  depositNote,
  preselectedServiceId,
  preselectedArtistId,
  preselectedNote,
  onClearPreselection,
  onOpenAdmin,
  isAdmin,
}: BookingSectionProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'mine'>('book');

  // Booking form state
  const [serviceId, setServiceId] = useState<string>('');
  const [artistId, setArtistId] = useState<string>('');
  const [date, setDate] = useState<string>(() => getTodayIso());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [placement, setPlacement] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [refImage, setRefImage] = useState<{ dataUrl: string; name: string } | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Booking | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Live slot availability
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Customer bookings & notifications
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<StudioNotification[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [refPreview, setRefPreview] = useState<{ name: string; data: string } | null>(null);
  const [refLoading, setRefLoading] = useState(false);

  // Defaults and pre-selection handoff
  useEffect(() => {
    if (!serviceId && services.length > 0) setServiceId(services[0].id);
  }, [services, serviceId]);

  useEffect(() => {
    if (!artistId && artists.length > 0) setArtistId(artists[0].id);
  }, [artists, artistId]);

  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
      setActiveTab('book');
      setConfirmation(null);
    }
    if (preselectedArtistId) {
      setArtistId(preselectedArtistId);
      setActiveTab('book');
      setConfirmation(null);
    }
    if (preselectedNote) {
      setNotes(preselectedNote);
      setActiveTab('book');
      setConfirmation(null);
    }
    if (preselectedServiceId || preselectedArtistId || preselectedNote) {
      onClearPreselection();
    }
  }, [preselectedServiceId, preselectedArtistId, preselectedNote, onClearPreselection]);

  // Autofill signed-in user info gently
  useEffect(() => {
    if (!user) return;
    if (!customerName && user.displayName) setCustomerName(user.displayName);
    if (!customerEmail && user.email) setCustomerEmail(user.email);
  }, [user, customerName, customerEmail]);

  const selectedArtist = useMemo(
    () => artists.find((a) => a.id === artistId) || null,
    [artists, artistId]
  );

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || null,
    [services, serviceId]
  );

  // Fetch live blocked slots whenever artist or date changes
  useEffect(() => {
    if (!artistId || !date) return;
    let active = true;
    setLoadingSlots(true);
    setSelectedTime('');
    fetchBlockedSlots(artistId, date)
      .then((rows) => {
        if (active) setBlockedSlots(rows);
      })
      .catch(() => {
        if (active) setBlockedSlots([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [artistId, date]);

  // Load customer bookings & notifications when signed in
  const refreshMine = async (uid: string) => {
    setLoadingMine(true);
    try {
      const [bks, ntfs] = await Promise.all([
        fetchUserBookings(uid),
        fetchUserNotifications(uid),
      ]);
      setMyBookings(bks);
      setNotifications(ntfs);
    } finally {
      setLoadingMine(false);
    }
  };

  useEffect(() => {
    if (!authReady || !user) {
      setMyBookings([]);
      setNotifications([]);
      return;
    }
    void refreshMine(user.uid);
  }, [authReady, user]);

  const blockedMap = useMemo(() => {
    const map = new Map<string, BlockedSlot>();
    for (const s of blockedSlots) {
      map.set(s.slotId, s);
    }
    return map;
  }, [blockedSlots]);

  const availableTimeSlots = useMemo(() => {
    if (!selectedArtist || !date) return [];
    const [y, m, d] = date.split('-').map(Number);
    if (!y || !m || !d) return [];
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    if (!selectedArtist.workingDays.includes(dayOfWeek)) {
      return [];
    }
    const now = new Date();
    const isToday = date === getTodayIso();
    return generateArtistSlots(selectedArtist).map((time) => {
      const slotId = buildSlotId(selectedArtist.id, date, time);
      const locked = blockedMap.get(slotId);
      let isPast = false;
      if (isToday) {
        const [h, min] = time.split(':').map(Number);
        const slotDt = new Date(y, m - 1, d, h, min);
        isPast = slotDt.getTime() <= now.getTime() + 15 * 60 * 1000;
      }
      return {
        time,
        slotId,
        status: locked ? locked.status : isPast ? 'past' : 'open',
      };
    });
  }, [selectedArtist, date, blockedMap]);

  const isArtistOffThatDay = useMemo(() => {
    if (!selectedArtist || !date) return false;
    const [y, m, d] = date.split('-').map(Number);
    if (!y || !m || !d) return false;
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    return !selectedArtist.workingDays.includes(dayOfWeek);
  }, [selectedArtist, date]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError('');
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 900, 520000);
      setRefImage(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to load image.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedService) {
      setFormError('Please select a tattoo or piercing service.');
      return;
    }
    if (!selectedArtist) {
      setFormError('Please select an artist.');
      return;
    }
    if (!date || !selectedTime) {
      setFormError('Please select an available date and time slot.');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!customerEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (customerPhone.trim().length < 6) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }
      const created = await createBookingAtomic({
        ownerUid: currentUser.uid,
        customerName,
        customerEmail,
        customerPhone,
        service: selectedService,
        artist: selectedArtist,
        date,
        time: selectedTime,
        placement,
        notes,
        referenceImage: refImage,
      });

      setConfirmation(created);
      setSelectedTime('');
      setPlacement('');
      setNotes('');
      setRefImage(null);

      // Refresh live slots and personal bookings
      const freshSlots = await fetchBlockedSlots(artistId, date);
      setBlockedSlots(freshSlots);
      await refreshMine(currentUser.uid);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not complete booking request.';
      setFormError(
        msg.includes('popup-closed-by-user')
          ? 'Sign-in was cancelled. Sign in with Google when you are ready to submit your request.'
          : msg
      );
      // Refresh slots on race condition
      if (artistId && date) {
        fetchBlockedSlots(artistId, date).then(setBlockedSlots).catch(() => {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (booking: Booking) => {
    setCancellingId(booking.id);
    try {
      await cancelBookingByCustomer(booking);
      if (user) await refreshMine(user.uid);
      if (artistId && date) {
        const freshSlots = await fetchBlockedSlots(artistId, date);
        setBlockedSlots(freshSlots);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleOpenRefPreview = async (booking: Booking) => {
    setRefLoading(true);
    try {
      const refDoc = await fetchBookingReference(booking.id);
      if (refDoc) {
        setRefPreview({ name: refDoc.imageName, data: refDoc.imageData });
      }
    } finally {
      setRefLoading(false);
    }
  };

  const handleMarkRead = async (n: StudioNotification) => {
    if (n.isRead) return;
    await markNotificationRead(n.id);
    setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
  };

  return (
    <section id="booking" className="ink-smoke-soft border-b border-[#26262C] py-20 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
        {/* Header & Workspace Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
              Online Appointment Booking
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase italic tracking-[0.01em] text-[#F3F1ED]"
              style={{ textWrap: 'balance' }}
            >
              Reserve Your{' '}
              <span className="font-brush not-italic font-normal lowercase text-[#A6A39D]">session</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex items-center p-1 bg-[#111114] border border-[#26262C]"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'book'}
                onClick={() => setActiveTab('book')}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'book'
                    ? 'bg-[#F3F1ED] text-black font-semibold'
                    : 'text-[#A6A39D] hover:text-[#F3F1ED]'
                }`}
              >
                New Booking
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'mine'}
                onClick={() => setActiveTab('mine')}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'mine'
                    ? 'bg-[#F3F1ED] text-black font-semibold'
                    : 'text-[#A6A39D] hover:text-[#F3F1ED]'
                }`}
              >
                My Bookings{unreadCount > 0 ? ` (${unreadCount})` : ''}
              </button>
            </div>

            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 border border-[#3F3F46] text-xs font-medium text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-black transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Admin
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: New Booking Form */}
        {activeTab === 'book' && (
          <>
            {confirmation ? (
              <div className="border border-[#3F3F46] bg-[#111114] p-8 sm:p-10 max-w-2xl space-y-6">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="w-7 h-7 text-[#F3F1ED] shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="font-mono-tabular text-xs text-[#E02826]">
                      Reference · {confirmation.referenceCode}
                    </p>
                    <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase italic tracking-[0.02em] text-[#F3F1ED]">
                      Appointment Request Submitted
                    </h3>
                    <p className="text-sm text-[#A6A39D] leading-relaxed">
                      Your slot is now locked to prevent double bookings while our studio reviews
                      your details. You will see confirmation updates under My Bookings.
                    </p>
                  </div>
                </div>

                <div className="border-t border-b border-[#26262C] py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-[#A6A39D]">Service</p>
                    <p className="text-[#F3F1ED] font-medium">{confirmation.serviceName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A6A39D]">Artist</p>
                    <p className="text-[#F3F1ED] font-medium">{confirmation.artistName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A6A39D]">Date & Time</p>
                    <p className="font-mono-tabular text-[#F3F1ED]">
                      {formatDateReadable(confirmation.date)} · {formatTime12h(confirmation.time)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A6A39D]">Estimated Rate</p>
                    <p className="font-mono-tabular text-[#F3F1ED]">{confirmation.priceEstimate}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('mine')}
                    className="px-5 py-2.5 bg-[#F3F1ED] text-black text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
                  >
                    View My Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="px-5 py-2.5 border border-[#26262C] text-xs font-medium text-[#F3F1ED] hover:border-white transition-colors cursor-pointer"
                  >
                    Book Another Session
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* Left Main Form */}
                <div className="lg:col-span-8 space-y-8 bg-[#111114] border border-[#26262C] p-6 sm:p-8">
                  {/* Step 1: Service & Artist */}
                  <div className="space-y-5">
                    <h3 className="text-sm font-semibold text-[#F3F1ED] pb-3 border-b border-[#26262C]">
                      01. Select Service & Artist
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Tattoo or Piercing Service</span>
                        <select
                          value={serviceId}
                          onChange={(e) => setServiceId(e.target.value)}
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] focus:outline-none focus:border-white"
                        >
                          <optgroup label="Tattoo Services">
                            {services
                              .filter((s) => s.category === 'tattoo')
                              .map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name} — {s.priceLabel}
                                </option>
                              ))}
                          </optgroup>
                          <optgroup label="Piercing Services">
                            {services
                              .filter((s) => s.category === 'piercing')
                              .map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name} — {s.priceLabel}
                                </option>
                              ))}
                          </optgroup>
                        </select>
                      </label>

                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Preferred Artist</span>
                        <select
                          value={artistId}
                          onChange={(e) => setArtistId(e.target.value)}
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] focus:outline-none focus:border-white"
                        >
                          {artists.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} ({a.role})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* Step 2: Date & Live Slots */}
                  <div className="space-y-5">
                    <h3 className="text-sm font-semibold text-[#F3F1ED] pb-3 border-b border-[#26262C]">
                      02. Choose Date & Available Time
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Preferred Date</span>
                        <input
                          type="date"
                          min={getTodayIso()}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] font-mono-tabular focus:outline-none focus:border-white"
                        />
                      </label>

                      <div className="space-y-1.5 sm:pt-6 text-xs text-[#A6A39D]">
                        <p>
                          Available times update live against studio bookings and admin-blocked
                          hours.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-[#A6A39D]">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Available Time Slots
                        </span>
                        {loadingSlots && <span>Checking availability...</span>}
                      </div>

                      {isArtistOffThatDay ? (
                        <div className="p-4 border border-[#26262C] bg-[#050506] text-xs text-[#A6A39D]">
                          {selectedArtist?.name} is off on {formatDateReadable(date)}. Please select
                          another date or choose a different artist.
                        </div>
                      ) : availableTimeSlots.length === 0 ? (
                        <div className="p-4 border border-[#26262C] bg-[#050506] text-xs text-[#A6A39D]">
                          No open time slots remain for this date.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                          {availableTimeSlots.map((slot) => {
                            const disabled = slot.status !== 'open';
                            const isSelected = selectedTime === slot.time;
                            return (
                              <button
                                key={slot.slotId}
                                type="button"
                                disabled={disabled}
                                onClick={() => setSelectedTime(slot.time)}
                                className={`h-11 px-3 border text-xs font-mono-tabular transition-colors flex items-center justify-center gap-1.5 ${
                                  disabled
                                    ? 'border-[#1D1D22] bg-[#050506]/50 text-[#5C5954] cursor-not-allowed line-through'
                                    : isSelected
                                      ? 'border-white bg-[#F3F1ED] text-black font-semibold cursor-pointer'
                                      : 'border-[#26262C] bg-[#050506] text-[#F3F1ED] hover:border-white cursor-pointer'
                                }`}
                              >
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                                <span>{formatTime12h(slot.time)}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 3: Client Details & Reference Image */}
                  <div className="space-y-5">
                    <h3 className="text-sm font-semibold text-[#F3F1ED] pb-3 border-b border-[#26262C]">
                      03. Your Details & Tattoo Reference
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Full Name *</span>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Juan Dela Cruz"
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] placeholder:text-[#5C5954] focus:outline-none focus:border-white"
                        />
                      </label>

                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Phone / Mobile Number *</span>
                        <input
                          type="tel"
                          required
                          maxLength={40}
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+63 9XX XXX XXXX"
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] font-mono-tabular placeholder:text-[#5C5954] focus:outline-none focus:border-white"
                        />
                      </label>

                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Email Address *</span>
                        <input
                          type="email"
                          required
                          maxLength={160}
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] placeholder:text-[#5C5954] focus:outline-none focus:border-white"
                        />
                      </label>

                      <label className="space-y-2 block">
                        <span className="text-xs text-[#A6A39D]">Placement / Size (Optional)</span>
                        <input
                          type="text"
                          maxLength={120}
                          value={placement}
                          onChange={(e) => setPlacement(e.target.value)}
                          placeholder="e.g. Left forearm, ~6 inches / Right helix"
                          className="w-full h-11 px-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] placeholder:text-[#5C5954] focus:outline-none focus:border-white"
                        />
                      </label>
                    </div>

                    <label className="space-y-2 block">
                      <span className="text-xs text-[#A6A39D]">Design Notes / Ideas</span>
                      <textarea
                        rows={3}
                        maxLength={1200}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Describe your concept, cover-up details, or preferred piercing jewelry finish."
                        className="w-full p-3 bg-[#050506] border border-[#26262C] text-sm text-[#F3F1ED] placeholder:text-[#5C5954] focus:outline-none focus:border-white"
                      />
                    </label>

                    {/* Reference Image Upload */}
                    <div className="space-y-2">
                      <span className="text-xs text-[#A6A39D] block">
                        Upload Reference Image (Optional · JPG, PNG, WebP)
                      </span>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />

                      {refImage ? (
                        <div className="flex items-center gap-4 p-3 border border-[#26262C] bg-[#050506]">
                          <img
                            src={refImage.dataUrl}
                            alt="Uploaded tattoo reference preview"
                            className="w-16 h-16 object-cover border border-[#26262C] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#F3F1ED] truncate">
                              {refImage.name}
                            </p>
                            <p className="text-xs text-[#A6A39D]">
                              Compressed and ready to attach to your request
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label="Remove reference image"
                            onClick={() => setRefImage(null)}
                            className="p-2 text-[#A6A39D] hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full border border-dashed border-[#26262C] hover:border-white bg-[#050506] px-4 py-6 flex flex-col items-center justify-center gap-2 text-xs text-[#A6A39D] hover:text-[#F3F1ED] transition-colors cursor-pointer"
                        >
                          <Upload className="w-5 h-5 text-[#F3F1ED]" strokeWidth={1.5} />
                          <span>Click to upload tattoo inspiration or placement photo</span>
                        </button>
                      )}
                      {uploadError && <p className="text-xs text-rose-400">{uploadError}</p>}
                    </div>
                  </div>

                  {formError && (
                    <div className="p-3.5 border border-rose-500/40 bg-rose-950/30 text-xs text-rose-200">
                      {formError}
                    </div>
                  )}
                </div>

                {/* Right Sticky Summary */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-[#26262C] bg-[#111114] p-6 space-y-6">
                  <div className="space-y-1 pb-4 border-b border-[#26262C]">
                    <p className="text-xs text-[#A6A39D] uppercase tracking-wider">Appointment Summary</p>
                    <h3 className="font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
                      {selectedService?.name || 'Select a service'}
                    </h3>
                  </div>

                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#A6A39D]">Category</dt>
                      <dd className="text-[#F3F1ED] capitalize">
                        {selectedService?.category || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#A6A39D]">Artist</dt>
                      <dd className="text-[#F3F1ED]">{selectedArtist?.name || '—'}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#A6A39D]">Date</dt>
                      <dd className="font-mono-tabular text-[#F3F1ED]">
                        {date ? formatDateReadable(date) : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#A6A39D]">Time</dt>
                      <dd className="font-mono-tabular text-[#F3F1ED]">
                        {selectedTime ? formatTime12h(selectedTime) : 'Pick a slot'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 pt-3 border-t border-[#26262C]">
                      <dt className="text-[#A6A39D]">Estimated Rate</dt>
                      <dd className="font-mono-tabular text-[#E02826] font-medium">
                        {selectedService?.priceLabel || '—'}
                      </dd>
                    </div>
                  </dl>

                  {depositNote && (
                    <p className="text-xs text-[#A6A39D] leading-relaxed">{depositNote}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !selectedTime || !selectedService || !selectedArtist}
                    className="w-full py-3.5 bg-[#F3F1ED] text-black text-sm font-semibold hover:bg-white disabled:bg-[#26262C] disabled:text-[#6E6B64] disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Submitting Request...'
                      : user
                        ? 'Submit Booking Request'
                        : 'Sign In & Submit Request'}
                  </button>

                  {!user && (
                    <p className="text-[11px] text-[#A6A39D] text-center leading-relaxed">
                      Google sign-in verifies your email so your booking details stay private and
                      notifications reach you.
                    </p>
                  )}
                </aside>
              </form>
            )}
          </>
        )}

        {/* TAB 2: My Bookings & Notifications */}
        {activeTab === 'mine' && (
          <div className="space-y-8">
            {!user ? (
              <div className="border border-[#26262C] bg-[#111114] p-10 text-center space-y-5 max-w-lg mx-auto">
                <Calendar className="w-8 h-8 text-[#F3F1ED] mx-auto" strokeWidth={1.5} />
                <div className="space-y-2">
                  <h3 className="font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
                    Sign in to view your appointments
                  </h3>
                  <p className="text-sm text-[#A6A39D]">
                    Access your booking confirmations, studio notifications, and reference photos
                    privately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => signInWithGoogle().catch(() => {})}
                  className="px-6 py-3 bg-[#F3F1ED] text-black text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#26262C]">
                  <div className="text-sm">
                    <span className="text-[#A6A39D]">Signed in as </span>
                    <span className="text-[#F3F1ED] font-medium">{user.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => signOutStudio()}
                    className="inline-flex items-center gap-1.5 text-xs text-[#A6A39D] hover:text-[#F3F1ED] border border-[#26262C] px-3 py-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>

                {/* Notifications List */}
                {notifications.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-[#F3F1ED]">
                      <Bell className="w-4 h-4 text-[#F3F1ED]" />
                      Notifications
                    </h3>
                    <div className="divide-y divide-[#1D1D22] border border-[#26262C] bg-[#111114]">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleMarkRead(n)}
                          className={`w-full text-left p-4 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                            n.isRead ? 'opacity-70 hover:opacity-100' : 'bg-[#18181C]'
                          }`}
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-[#F3F1ED]">
                              {n.title}
                              {!n.isRead && (
                                <span className="ml-2 text-[11px] font-semibold text-white">
                                  New
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-[#A6A39D] leading-relaxed">{n.message}</p>
                          </div>
                          <span className="text-[11px] font-mono-tabular text-[#A6A39D] shrink-0">
                            {formatTimestamp(n.createdAt)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Appointments List */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#F3F1ED]">Your Appointments</h3>
                  {loadingMine ? (
                    <div className="p-8 border border-[#26262C] bg-[#111114] text-sm text-[#A6A39D]">
                      Loading your bookings...
                    </div>
                  ) : myBookings.length === 0 ? (
                    <div className="p-8 border border-[#26262C] bg-[#111114] text-sm text-[#A6A39D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <span>You have no appointments yet.</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('book')}
                        className="px-4 py-2 bg-[#F3F1ED] text-black text-xs font-semibold cursor-pointer self-start"
                      >
                        Book First Session
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#1D1D22] border border-[#26262C] bg-[#111114]">
                      {myBookings.map((b) => {
                        const meta = STATUS_META[b.status];
                        const canCancel = b.status === 'pending' || b.status === 'confirmed';
                        return (
                          <div
                            key={b.id}
                            className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                          >
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono-tabular text-[#E02826]">
                                  {b.referenceCode}
                                </span>
                                <span aria-hidden="true" className="text-[#5C5954]">·</span>
                                <span className={`font-semibold ${meta.className}`}>
                                  {meta.label}
                                </span>
                              </div>
                              <p className="text-base font-semibold text-[#F3F1ED]">
                                {b.serviceName} with {b.artistName}
                              </p>
                              <p className="text-xs font-mono-tabular text-[#A6A39D]">
                                {formatDateReadable(b.date)} · {formatTime12h(b.time)} ·{' '}
                                {b.priceEstimate}
                              </p>
                              {b.adminNotes && (
                                <p className="text-xs text-[#F3F1ED]/90 pt-1">
                                  Studio note: {b.adminNotes}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                              {b.hasReferenceImage && (
                                <button
                                  type="button"
                                  disabled={refLoading}
                                  onClick={() => handleOpenRefPreview(b)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#26262C] text-xs text-[#F3F1ED] hover:border-white cursor-pointer"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  Reference
                                </button>
                              )}
                              {canCancel && (
                                <button
                                  type="button"
                                  disabled={cancellingId === b.id}
                                  onClick={() => handleCancelBooking(b)}
                                  className="px-3 py-2 border border-rose-500/40 text-xs text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                                >
                                  {cancellingId === b.id ? 'Cancelling...' : 'Cancel Slot'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reference Image Modal */}
      {refPreview && (
        <div
          className="fixed inset-0 z-50 bg-[#050506]/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setRefPreview(null)}
        >
          <div
            className="max-w-xl w-full bg-[#111114] border border-[#26262C] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#26262C]">
              <span className="text-xs text-[#F3F1ED] truncate">{refPreview.name}</span>
              <button
                type="button"
                aria-label="Close reference image"
                onClick={() => setRefPreview(null)}
                className="text-[#A6A39D] hover:text-[#F3F1ED] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={refPreview.data}
              alt={refPreview.name}
              className="w-full max-h-[70vh] object-contain bg-[#050506]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
