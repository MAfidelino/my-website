import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Database,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  Plus,
  Search,
  Settings,
  Trash2,
  Unlock,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  buildSlotId,
  formatDateReadable,
  formatTime12h,
  generateArtistSlots,
  slugifyId,
  type Artist,
  type BlockedSlot,
  type Booking,
  type BookingStatus,
  type CustomerRecord,
  type GalleryItem,
  type ServiceCategory,
  type StudioProfile,
  type StudioService,
} from '../types/studio';
import {
  deleteArtist,
  deleteGalleryItem,
  deleteService,
  fetchAllBookings,
  fetchAllCustomers,
  fetchBlockedSlots,
  fetchBookingReference,
  saveArtist,
  saveGalleryItem,
  saveService,
  saveStudioProfile,
  seedDefaultStudioCatalog,
  toggleAdminBlockedSlot,
  updateBookingStatusAsAdmin,
  updateCustomerNotes,
} from '../lib/studioApi';
import { compressImageToDataUrl } from '../lib/imageUtils';
import { StudioImage } from './StudioImage';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'availability'
  | 'artists'
  | 'services'
  | 'gallery'
  | 'customers'
  | 'settings';

const STATUS_STYLE: Record<BookingStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'text-amber-400' },
  confirmed: { label: 'Confirmed', color: 'text-emerald-400' },
  completed: { label: 'Completed', color: 'text-[#E02826]' },
  cancelled: { label: 'Cancelled', color: 'text-rose-400' },
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface AdminDashboardProps {
  user: User;
  artists: Artist[];
  services: StudioService[];
  gallery: GalleryItem[];
  profile: StudioProfile;
  isCatalogSeeded: boolean;
  onRefreshCatalog: () => Promise<void>;
  onExit: () => void;
}

export function AdminDashboard({
  user,
  artists,
  services,
  gallery,
  profile,
  isCatalogSeeded,
  onRefreshCatalog,
  onExit,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [seeding, setSeeding] = useState(false);

  // Appointments filters
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminNoteDraft, setAdminNoteDraft] = useState('');
  const [bookingRefImg, setBookingRefImg] = useState<{ name: string; data: string } | null>(null);

  // Availability tab
  const [availArtistId, setAvailArtistId] = useState(artists[0]?.id || '');
  const [availDate, setAvailDate] = useState(() => getTodayIso());
  const [availSlots, setAvailSlots] = useState<BlockedSlot[]>([]);

  // Artist editor
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);
  const [isNewArtist, setIsNewArtist] = useState(false);

  // Service editor
  const [editingService, setEditingService] = useState<StudioService | null>(null);
  const [isNewService, setIsNewService] = useState(false);

  // Gallery editor
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [isNewGallery, setIsNewGallery] = useState(false);

  // Customer search / notes
  const [customerSearch, setCustomerSearch] = useState('');
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [customerNoteDraft, setCustomerNoteDraft] = useState('');

  // Studio settings form
  const [profileDraft, setProfileDraft] = useState<StudioProfile>(profile);

  useEffect(() => {
    setProfileDraft(profile);
  }, [profile]);

  useEffect(() => {
    if (!availArtistId && artists.length > 0) setAvailArtistId(artists[0].id);
  }, [artists, availArtistId]);

  const showNotice = (msg: string) => {
    setErrorMsg('');
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const loadAdminData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [bks, custs] = await Promise.all([fetchAllBookings(), fetchAllCustomers()]);
      setBookings(bks);
      setCustomers(custs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, []);

  useEffect(() => {
    if (tab !== 'availability' || !availArtistId || !availDate) return;
    fetchBlockedSlots(availArtistId, availDate)
      .then(setAvailSlots)
      .catch(() => setAvailSlots([]));
  }, [tab, availArtistId, availDate]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setErrorMsg('');
    try {
      await seedDefaultStudioCatalog();
      await onRefreshCatalog();
      showNotice('Initial GUATYES artists, services, gallery, and studio settings saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not initialize catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.referenceCode.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.artistName.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, bookingSearch]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const kpis = useMemo(
    () => ({
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      artists: artists.filter((a) => a.isActive).length,
      services: services.filter((s) => s.isActive).length,
      customers: customers.length,
    }),
    [bookings, artists, services, customers]
  );

  const openBookingDetail = async (b: Booking) => {
    setSelectedBooking(b);
    setAdminNoteDraft(b.adminNotes || '');
    setBookingRefImg(null);
    if (b.hasReferenceImage) {
      const refDoc = await fetchBookingReference(b.id).catch(() => null);
      if (refDoc) setBookingRefImg({ name: refDoc.imageName, data: refDoc.imageData });
    }
  };

  const handleBookingStatusChange = async (b: Booking, nextStatus: BookingStatus) => {
    try {
      await updateBookingStatusAsAdmin(b, nextStatus, adminNoteDraft);
      await loadAdminData();
      setSelectedBooking(null);
      showNotice(`Booking ${b.referenceCode} updated to ${nextStatus}. Customer notified.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const availArtist = artists.find((a) => a.id === availArtistId) || null;
  const availSlotMap = useMemo(() => {
    const m = new Map<string, BlockedSlot>();
    for (const s of availSlots) m.set(s.slotId, s);
    return m;
  }, [availSlots]);

  const handleToggleSlot = async (time: string, existing?: BlockedSlot) => {
    if (!availArtist) return;
    if (existing && existing.status === 'booked') {
      setErrorMsg('This slot belongs to an active booking. Cancel the booking in Appointments to release it.');
      return;
    }
    try {
      await toggleAdminBlockedSlot(availArtist.id, availDate, time, existing);
      const fresh = await fetchBlockedSlots(availArtist.id, availDate);
      setAvailSlots(fresh);
      showNotice(existing ? `Opened ${formatTime12h(time)}.` : `Blocked ${formatTime12h(time)}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update slot.');
    }
  };

  const handleImageUploadToEditor = async (
    file: File,
    onDone: (dataUrl: string) => void
  ) => {
    try {
      const compressed = await compressImageToDataUrl(file, 960, 540000);
      onDone(compressed.dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'bookings', label: 'Appointments', icon: <Calendar className="w-4 h-4" /> },
    { id: 'availability', label: 'Availability', icon: <Lock className="w-4 h-4" /> },
    { id: 'artists', label: 'Artists', icon: <Users className="w-4 h-4" /> },
    { id: 'services', label: 'Services', icon: <Layers className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Studio Info', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#050506] text-[#F3F1ED] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#26262C] bg-[#0B0B0D] flex flex-col">
        <div className="p-5 border-b border-[#26262C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/691081337_2183890882373980_1563575005475859785_n.jpg_4f20d401.png"
              alt="Guatyes 1996 Tattoo Ink logo"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <div>
              <p className="chicano-brand text-xl leading-none py-0.5">GUATYES</p>
              <p className="text-[10px] font-display uppercase tracking-[0.14em] text-[#A6A39D] mt-0.5">
                Studio Admin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 text-xs text-[#A6A39D] hover:text-[#F3F1ED] border border-[#26262C] px-2.5 py-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Site
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#C81E1E] text-[#F3F1ED]'
                  : 'text-[#A6A39D] hover:text-[#F3F1ED] hover:bg-[#18181C]'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-[#26262C] text-[11px] text-[#A6A39D] truncate">
          {user.email}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 space-y-6 overflow-x-hidden">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#26262C]">
          <div>
            <p className="text-xs text-[#A6A39D]">Admin / {navItems.find((n) => n.id === tab)?.label}</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase italic tracking-[0.02em] text-[#F3F1ED]">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>

          {!isCatalogSeeded && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedCatalog}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold hover:bg-[#DC2626] cursor-pointer"
            >
              <Database className="w-4 h-4" />
              {seeding ? 'Saving Defaults...' : 'Save Starter Catalog to Firestore'}
            </button>
          )}
        </div>

        {feedback && (
          <div className="p-3.5 border border-emerald-500/40 bg-emerald-950/30 text-xs text-emerald-200">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 border border-rose-500/40 bg-rose-950/30 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-5 border border-[#26262C] divide-x divide-y lg:divide-y-0 divide-[#26262C] bg-[#111114]">
              {[
                { label: 'Pending Requests', value: kpis.pending },
                { label: 'Confirmed Sessions', value: kpis.confirmed },
                { label: 'Active Artists', value: kpis.artists },
                { label: 'Active Services', value: kpis.services },
                { label: 'Customers', value: kpis.customers },
              ].map((stat) => (
                <div key={stat.label} className="p-5 space-y-1">
                  <p className="text-xs text-[#A6A39D]">{stat.label}</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#F3F1ED]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {!isCatalogSeeded && (
              <div className="p-6 border border-[#E02826]/40 bg-[#111114] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-[#F3F1ED]">
                    Ready to customize your real GUATYES shop data
                  </h2>
                  <p className="text-xs text-[#A6A39D]">
                    Click to persist the starter artists, services, pricing, and portfolio items into
                    Firestore so you can edit them and upload your real Facebook photos.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedCatalog}
                  className="px-4 py-2.5 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {seeding ? 'Initializing...' : 'Initialize Catalog'}
                </button>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F3F1ED]">Recent Appointment Requests</h2>
                <button
                  type="button"
                  onClick={() => setTab('bookings')}
                  className="text-xs text-[#E02826] hover:text-[#F04438] cursor-pointer"
                >
                  View all
                </button>
              </div>
              {loading ? (
                <p className="text-xs text-[#A6A39D]">Loading...</p>
              ) : bookings.length === 0 ? (
                <div className="p-8 border border-[#26262C] bg-[#111114] text-xs text-[#A6A39D]">
                  No appointment requests yet. Bookings submitted by customers will appear here.
                </div>
              ) : (
                <div className="overflow-x-auto border border-[#26262C] bg-[#111114]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#26262C] text-[#A6A39D]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Reference</th>
                        <th className="px-4 py-3 font-medium">Customer</th>
                        <th className="px-4 py-3 font-medium">Service</th>
                        <th className="px-4 py-3 font-medium">Date & Time</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1D1D22]">
                      {bookings.slice(0, 6).map((b) => (
                        <tr
                          key={b.id}
                          onClick={() => openBookingDetail(b)}
                          className="hover:bg-[#18181C] cursor-pointer"
                        >
                          <td className="px-4 py-3 font-mono-tabular text-[#E02826]">{b.referenceCode}</td>
                          <td className="px-4 py-3 text-[#F3F1ED]">{b.customerName}</td>
                          <td className="px-4 py-3 text-[#A6A39D]">{b.serviceName}</td>
                          <td className="px-4 py-3 font-mono-tabular text-[#F3F1ED]">
                            {b.date} · {formatTime12h(b.time)}
                          </td>
                          <td className={`px-4 py-3 font-medium ${STATUS_STYLE[b.status].color}`}>
                            {STATUS_STYLE[b.status].label}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* APPOINTMENTS */}
        {tab === 'bookings' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#111114] border border-[#26262C]">
                {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                      statusFilter === st ? 'bg-[#C81E1E] text-[#F3F1ED]' : 'text-[#A6A39D] hover:text-[#F3F1ED]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#A6A39D] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search name, ref, artist..."
                  className="w-full h-9 pl-9 pr-3 bg-[#111114] border border-[#26262C] text-xs text-[#F3F1ED] focus:outline-none focus:border-[#E02826]"
                />
              </div>
            </div>

            <div className="overflow-x-auto border border-[#26262C] bg-[#111114]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#26262C] text-[#A6A39D]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Ref</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Artist</th>
                    <th className="px-4 py-3 font-medium">Date & Time</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1D22]">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#A6A39D]">
                        No matching appointments found.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#18181C]">
                        <td className="px-4 py-3 font-mono-tabular text-[#E02826]">{b.referenceCode}</td>
                        <td className="px-4 py-3">
                          <p className="text-[#F3F1ED] font-medium">{b.customerName}</p>
                          <p className="text-[#A6A39D]">{b.customerPhone}</p>
                        </td>
                        <td className="px-4 py-3 text-[#F3F1ED]">{b.serviceName}</td>
                        <td className="px-4 py-3 text-[#A6A39D]">{b.artistName}</td>
                        <td className="px-4 py-3 font-mono-tabular text-[#F3F1ED]">
                          {b.date} · {formatTime12h(b.time)}
                        </td>
                        <td className={`px-4 py-3 font-medium ${STATUS_STYLE[b.status].color}`}>
                          {STATUS_STYLE[b.status].label}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openBookingDetail(b)}
                            className="px-3 py-1.5 border border-[#26262C] hover:border-[#E02826] text-[#F3F1ED] cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AVAILABILITY & DOUBLE-BOOKING CONTROL */}
        {tab === 'availability' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#A6A39D]">Artist</span>
                <select
                  value={availArtistId}
                  onChange={(e) => setAvailArtistId(e.target.value)}
                  className="w-full h-10 px-3 bg-[#111114] border border-[#26262C] text-xs text-[#F3F1ED]"
                >
                  {artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs text-[#A6A39D]">Date</span>
                <input
                  type="date"
                  value={availDate}
                  onChange={(e) => setAvailDate(e.target.value)}
                  className="w-full h-10 px-3 bg-[#111114] border border-[#26262C] text-xs font-mono-tabular text-[#F3F1ED]"
                />
              </label>
            </div>

            <p className="text-xs text-[#A6A39D]">
              Click any open slot to block it (walk-in or day off) so online customers cannot double
              book. Booked customer slots are locked until cancelled in Appointments.
            </p>

            {availArtist && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {generateArtistSlots(availArtist).map((time) => {
                  const slotId = buildSlotId(availArtist.id, availDate, time);
                  const existing = availSlotMap.get(slotId);
                  const isBooked = existing?.status === 'booked';
                  const isBlocked = existing?.status === 'blocked';
                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => handleToggleSlot(time, existing)}
                      className={`p-3 border text-left space-y-1.5 transition-colors cursor-pointer ${
                        isBooked
                          ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                          : isBlocked
                            ? 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                            : 'border-[#26262C] bg-[#111114] hover:border-[#E02826] text-[#F3F1ED]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-xs font-medium">
                          {formatTime12h(time)}
                        </span>
                        {isBlocked || isBooked ? (
                          <Lock className="w-3.5 h-3.5 opacity-70" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5 opacity-40" />
                        )}
                      </div>
                      <p className="text-[11px] opacity-80">
                        {isBooked ? 'Booked' : isBlocked ? 'Blocked' : 'Open'}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ARTISTS */}
        {tab === 'artists' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => {
                setIsNewArtist(true);
                setEditingArtist({
                  id: '',
                  name: '',
                  role: 'Tattoo Artist',
                  bio: '',
                  specialties: [],
                  imageUrl: '',
                  experience: '',
                  instagramHandle: '',
                  isActive: true,
                  workingDays: [2, 3, 4, 5, 6],
                  startHour: 11,
                  endHour: 19,
                  slotDurationMinutes: 60,
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Artist
            </button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {artists.map((a) => (
                <div key={a.id} className="border border-[#26262C] bg-[#111114] overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-[#050506]">
                    <StudioImage src={a.imageUrl} alt={a.name} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#E02826]">
                        {a.role} · {a.isActive ? 'Active' : 'Hidden'}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#F3F1ED]">{a.name}</h3>
                      <p className="text-[11px] font-mono-tabular text-[#A6A39D] mt-1">
                        {a.workingDays.map((d) => DAY_NAMES[d]).join(', ')} · {a.startHour}:00–{a.endHour}:00
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#26262C]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewArtist(false);
                          setEditingArtist({ ...a });
                        }}
                        className="text-xs text-[#F3F1ED] hover:text-[#E02826] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteArtist(a.id);
                          await onRefreshCatalog();
                          showNotice(`Removed ${a.name}.`);
                        }}
                        className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES & PRICING */}
        {tab === 'services' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => {
                setIsNewService(true);
                setEditingService({
                  id: '',
                  category: 'tattoo',
                  name: '',
                  description: '',
                  priceMin: 1500,
                  priceMax: 5000,
                  priceLabel: '₱1,500 – ₱5,000',
                  durationMinutes: 90,
                  isFeatured: false,
                  isActive: true,
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>

            <div className="overflow-x-auto border border-[#26262C] bg-[#111114]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#26262C] text-[#A6A39D]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Price Label</th>
                    <th className="px-4 py-3 font-medium">Duration</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1D22]">
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 text-[#F3F1ED] font-medium">{s.name}</td>
                      <td className="px-4 py-3 capitalize text-[#A6A39D]">{s.category}</td>
                      <td className="px-4 py-3 font-mono-tabular text-[#E02826]">{s.priceLabel}</td>
                      <td className="px-4 py-3 font-mono-tabular text-[#A6A39D]">{s.durationMinutes} min</td>
                      <td className="px-4 py-3 text-[#F3F1ED]">{s.isActive ? 'Active' : 'Hidden'}</td>
                      <td className="px-4 py-3 text-right space-x-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewService(false);
                            setEditingService({ ...s });
                          }}
                          className="text-[#F3F1ED] hover:text-[#E02826] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteService(s.id);
                            await onRefreshCatalog();
                            showNotice(`Deleted ${s.name}.`);
                          }}
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* GALLERY */}
        {tab === 'gallery' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setIsNewGallery(true);
                  setEditingGallery({
                    id: '',
                    title: '',
                    category: 'tattoo',
                    style: 'Black & Grey',
                    artistId: artists[0]?.id,
                    artistName: artists[0]?.name || 'Marlo Guatno',
                    imageUrl: '',
                    description: '',
                    sessionTime: '',
                    isFeatured: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Upload Portfolio Photo
              </button>
              <p className="text-xs text-[#A6A39D]">
                Upload actual tattoo & piercing photos directly from your Facebook page exports.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {gallery.map((g) => (
                <div key={g.id} className="border border-[#26262C] bg-[#111114] overflow-hidden">
                  <div className="aspect-[4/3] bg-[#050506]">
                    <StudioImage src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="text-[11px] text-[#E02826]">
                      {g.style} · {g.artistName}
                    </p>
                    <h3 className="font-display text-xl text-[#F3F1ED]">{g.title}</h3>
                    <div className="flex justify-between pt-2 border-t border-[#26262C] text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewGallery(false);
                          setEditingGallery({ ...g });
                        }}
                        className="text-[#F3F1ED] hover:text-[#E02826] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteGalleryItem(g.id);
                          await onRefreshCatalog();
                          showNotice(`Removed ${g.title} from gallery.`);
                        }}
                        className="text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === 'customers' && (
          <div className="space-y-5">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#A6A39D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customer..."
                className="w-full h-9 pl-9 pr-3 bg-[#111114] border border-[#26262C] text-xs text-[#F3F1ED]"
              />
            </div>

            <div className="overflow-x-auto border border-[#26262C] bg-[#111114]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#26262C] text-[#A6A39D]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium text-right">Bookings</th>
                    <th className="px-4 py-3 font-medium">Last Date</th>
                    <th className="px-4 py-3 font-medium text-right">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1D22]">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#A6A39D]">
                        No customers recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((c) => (
                      <tr key={c.uid}>
                        <td className="px-4 py-3 text-[#F3F1ED] font-medium">{c.name}</td>
                        <td className="px-4 py-3 text-[#A6A39D]">{c.email}</td>
                        <td className="px-4 py-3 font-mono-tabular text-[#A6A39D]">{c.phone}</td>
                        <td className="px-4 py-3 font-mono-tabular text-right text-[#F3F1ED]">
                          {c.totalBookings}
                        </td>
                        <td className="px-4 py-3 font-mono-tabular text-[#A6A39D]">
                          {c.lastBookingDate || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCustomer(c);
                              setCustomerNoteDraft(c.notes || '');
                            }}
                            className="text-[#E02826] hover:text-[#F04438] cursor-pointer"
                          >
                            {c.notes ? 'Edit note' : 'Add note'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STUDIO INFO SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveStudioProfile(profileDraft);
                await onRefreshCatalog();
                showNotice('Studio profile saved.');
              } catch (err) {
                setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
              }
            }}
            className="max-w-2xl border border-[#26262C] bg-[#111114] p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 block">
                <span className="text-xs text-[#A6A39D]">Studio Name</span>
                <input
                  value={profileDraft.studioName}
                  onChange={(e) => setProfileDraft({ ...profileDraft, studioName: e.target.value })}
                  className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs text-[#A6A39D]">Phone</span>
                <input
                  value={profileDraft.phone}
                  onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                  className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm font-mono-tabular"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs text-[#A6A39D]">Address</span>
                <input
                  value={profileDraft.address}
                  onChange={(e) => setProfileDraft({ ...profileDraft, address: e.target.value })}
                  className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs text-[#A6A39D]">City / Province</span>
                <input
                  value={profileDraft.city}
                  onChange={(e) => setProfileDraft({ ...profileDraft, city: e.target.value })}
                  className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs text-[#A6A39D]">Email</span>
                <input
                  value={profileDraft.email}
                  onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                  className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs text-[#A6A39D]">Hours</span>
                <input
                  value={profileDraft.hoursText}
                  onChange={(e) => setProfileDraft({ ...profileDraft, hoursText: e.target.value })}
                  className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm"
                />
              </label>
            </div>
            <label className="space-y-1 block">
              <span className="text-xs text-[#A6A39D]">Facebook Page URL</span>
              <input
                value={profileDraft.facebookUrl}
                onChange={(e) => setProfileDraft({ ...profileDraft, facebookUrl: e.target.value })}
                className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-sm"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs text-[#A6A39D]">About Story</span>
              <textarea
                rows={4}
                value={profileDraft.aboutStory}
                onChange={(e) => setProfileDraft({ ...profileDraft, aboutStory: e.target.value })}
                className="w-full p-3 bg-[#050506] border border-[#26262C] text-sm"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs text-[#A6A39D]">Deposit & Cancellation Policy</span>
              <textarea
                rows={2}
                value={profileDraft.depositNote || ''}
                onChange={(e) => setProfileDraft({ ...profileDraft, depositNote: e.target.value })}
                className="w-full p-3 bg-[#050506] border border-[#26262C] text-sm"
              />
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
            >
              Save Studio Settings
            </button>
          </form>
        )}
      </main>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 bg-[#050506]/90 flex items-center justify-center p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="max-w-xl w-full bg-[#111114] border border-[#26262C] p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tabular text-xs text-[#E02826]">
                  {selectedBooking.referenceCode}
                </p>
                <h3 className="font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
                  {selectedBooking.customerName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedBooking(null)}
                className="text-[#A6A39D] hover:text-[#F3F1ED] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs border-y border-[#26262C] py-4">
              <div>
                <p className="text-[#A6A39D]">Service</p>
                <p className="text-[#F3F1ED]">{selectedBooking.serviceName}</p>
              </div>
              <div>
                <p className="text-[#A6A39D]">Artist</p>
                <p className="text-[#F3F1ED]">{selectedBooking.artistName}</p>
              </div>
              <div>
                <p className="text-[#A6A39D]">When</p>
                <p className="font-mono-tabular text-[#F3F1ED]">
                  {formatDateReadable(selectedBooking.date)} · {formatTime12h(selectedBooking.time)}
                </p>
              </div>
              <div>
                <p className="text-[#A6A39D]">Contact</p>
                <p className="text-[#F3F1ED]">{selectedBooking.customerPhone}</p>
                <p className="text-[#A6A39D] truncate">{selectedBooking.customerEmail}</p>
              </div>
              {selectedBooking.placement && (
                <div className="col-span-2">
                  <p className="text-[#A6A39D]">Placement / Size</p>
                  <p className="text-[#F3F1ED]">{selectedBooking.placement}</p>
                </div>
              )}
              {selectedBooking.notes && (
                <div className="col-span-2">
                  <p className="text-[#A6A39D]">Client Notes</p>
                  <p className="text-[#F3F1ED] leading-relaxed">{selectedBooking.notes}</p>
                </div>
              )}
            </div>

            {bookingRefImg && (
              <div className="space-y-1.5">
                <p className="text-xs text-[#A6A39D]">Reference Image ({bookingRefImg.name})</p>
                <img
                  src={bookingRefImg.data}
                  alt={bookingRefImg.name}
                  className="w-full max-h-60 object-contain bg-[#050506] border border-[#26262C]"
                />
              </div>
            )}

            <label className="space-y-1.5 block">
              <span className="text-xs text-[#A6A39D]">Studio Note (sent with notification)</span>
              <textarea
                rows={2}
                value={adminNoteDraft}
                onChange={(e) => setAdminNoteDraft(e.target.value)}
                className="w-full p-2.5 bg-[#050506] border border-[#26262C] text-xs"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleBookingStatusChange(selectedBooking, 'confirmed')}
                className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => handleBookingStatusChange(selectedBooking, 'completed')}
                className="px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
              >
                Mark Completed
              </button>
              <button
                type="button"
                onClick={() => handleBookingStatusChange(selectedBooking, 'cancelled')}
                className="px-4 py-2 border border-rose-500/50 text-rose-300 text-xs font-semibold cursor-pointer"
              >
                Cancel & Free Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Artist Editor Modal */}
      {editingArtist && (
        <div
          className="fixed inset-0 z-50 bg-[#050506]/90 flex items-center justify-center p-4"
          onClick={() => setEditingArtist(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const finalId = isNewArtist ? slugifyId(editingArtist.name) : editingArtist.id;
              await saveArtist({ ...editingArtist, id: finalId }, isNewArtist);
              await onRefreshCatalog();
              setEditingArtist(null);
              showNotice('Artist saved.');
            }}
            className="max-w-lg w-full bg-[#111114] border border-[#26262C] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[0.03em]">
              {isNewArtist ? 'Add Artist' : 'Edit Artist'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Name"
                value={editingArtist.name}
                onChange={(e) => setEditingArtist({ ...editingArtist, name: e.target.value })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              />
              <input
                required
                placeholder="Role"
                value={editingArtist.role}
                onChange={(e) => setEditingArtist({ ...editingArtist, role: e.target.value })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              />
              <input
                type="number"
                min={0}
                max={23}
                value={editingArtist.startHour}
                onChange={(e) => setEditingArtist({ ...editingArtist, startHour: Number(e.target.value) })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs font-mono-tabular"
              />
              <input
                type="number"
                min={1}
                max={24}
                value={editingArtist.endHour}
                onChange={(e) => setEditingArtist({ ...editingArtist, endHour: Number(e.target.value) })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs font-mono-tabular"
              />
            </div>
            <label className="space-y-1 block">
              <span className="text-xs text-[#A6A39D]">Working Days</span>
              <div className="flex flex-wrap gap-1.5">
                {DAY_NAMES.map((day, idx) => {
                  const active = editingArtist.workingDays.includes(idx);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setEditingArtist({
                          ...editingArtist,
                          workingDays: active
                            ? editingArtist.workingDays.filter((d) => d !== idx)
                            : [...editingArtist.workingDays, idx],
                        })
                      }
                      className={`px-2.5 py-1 text-xs border cursor-pointer ${
                        active ? 'border-[#E02826] bg-[#C81E1E] text-[#F3F1ED]' : 'border-[#26262C] text-[#A6A39D]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </label>
            <input
              placeholder="Specialties (comma-separated)"
              value={(editingArtist.specialties || []).join(', ')}
              onChange={(e) =>
                setEditingArtist({
                  ...editingArtist,
                  specialties: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 8),
                })
              }
              className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            <textarea
              rows={3}
              placeholder="Bio"
              value={editingArtist.bio || ''}
              onChange={(e) => setEditingArtist({ ...editingArtist, bio: e.target.value })}
              className="w-full p-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            <label className="inline-flex items-center gap-2 text-xs text-[#A6A39D] cursor-pointer">
              <Upload className="w-4 h-4 text-[#E02826]" />
              Upload Portrait Photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImageUploadToEditor(f, (url) => setEditingArtist({ ...editingArtist, imageUrl: url }));
                }}
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingArtist(null)}
                className="px-4 py-2 border border-[#26262C] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
              >
                Save Artist
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Service Editor Modal */}
      {editingService && (
        <div
          className="fixed inset-0 z-50 bg-[#050506]/90 flex items-center justify-center p-4"
          onClick={() => setEditingService(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const finalId = isNewService
                ? slugifyId(`${editingService.category}-${editingService.name}`)
                : editingService.id;
              await saveService({ ...editingService, id: finalId }, isNewService);
              await onRefreshCatalog();
              setEditingService(null);
              showNotice('Service saved.');
            }}
            className="max-w-lg w-full bg-[#111114] border border-[#26262C] p-6 space-y-4"
          >
            <h3 className="font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[0.03em]">
              {isNewService ? 'Add Service' : 'Edit Service'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editingService.category}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    category: e.target.value as ServiceCategory,
                  })
                }
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              >
                <option value="tattoo">Tattoo</option>
                <option value="piercing">Piercing</option>
              </select>
              <input
                type="number"
                min={15}
                max={720}
                value={editingService.durationMinutes}
                onChange={(e) =>
                  setEditingService({ ...editingService, durationMinutes: Number(e.target.value) })
                }
                placeholder="Minutes"
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs font-mono-tabular"
              />
            </div>
            <input
              required
              placeholder="Service name"
              value={editingService.name}
              onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
              className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                type="number"
                min={0}
                value={editingService.priceMin}
                onChange={(e) => setEditingService({ ...editingService, priceMin: Number(e.target.value) })}
                placeholder="Min"
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs font-mono-tabular"
              />
              <input
                type="number"
                min={0}
                value={editingService.priceMax}
                onChange={(e) => setEditingService({ ...editingService, priceMax: Number(e.target.value) })}
                placeholder="Max"
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs font-mono-tabular"
              />
              <input
                required
                value={editingService.priceLabel}
                onChange={(e) => setEditingService({ ...editingService, priceLabel: e.target.value })}
                placeholder="Display price"
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs font-mono-tabular"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Description"
              value={editingService.description || ''}
              onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
              className="w-full p-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="px-4 py-2 border border-[#26262C] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Gallery Editor Modal */}
      {editingGallery && (
        <div
          className="fixed inset-0 z-50 bg-[#050506]/90 flex items-center justify-center p-4"
          onClick={() => setEditingGallery(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingGallery.imageUrl) {
                setErrorMsg('Please upload a photo before saving.');
                return;
              }
              const finalId = isNewGallery ? slugifyId(`work-${editingGallery.title}`) : editingGallery.id;
              await saveGalleryItem({ ...editingGallery, id: finalId }, isNewGallery);
              await onRefreshCatalog();
              setEditingGallery(null);
              showNotice('Portfolio item saved.');
            }}
            className="max-w-lg w-full bg-[#111114] border border-[#26262C] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[0.03em]">
              {isNewGallery ? 'Upload Portfolio Photo' : 'Edit Portfolio Item'}
            </h3>
            <input
              required
              placeholder="Piece Title"
              value={editingGallery.title}
              onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
              className="w-full h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editingGallery.category}
                onChange={(e) =>
                  setEditingGallery({ ...editingGallery, category: e.target.value as ServiceCategory })
                }
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              >
                <option value="tattoo">Tattoo</option>
                <option value="piercing">Piercing</option>
              </select>
              <input
                required
                placeholder="Style (e.g. Blackwork)"
                value={editingGallery.style}
                onChange={(e) => setEditingGallery({ ...editingGallery, style: e.target.value })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Artist name"
                value={editingGallery.artistName}
                onChange={(e) => setEditingGallery({ ...editingGallery, artistName: e.target.value })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              />
              <input
                placeholder="Session time (optional)"
                value={editingGallery.sessionTime || ''}
                onChange={(e) => setEditingGallery({ ...editingGallery, sessionTime: e.target.value })}
                className="h-10 px-3 bg-[#050506] border border-[#26262C] text-xs"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Description"
              value={editingGallery.description || ''}
              onChange={(e) => setEditingGallery({ ...editingGallery, description: e.target.value })}
              className="w-full p-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            {editingGallery.imageUrl && (
              <div className="relative">
                <img
                  src={editingGallery.imageUrl}
                  alt="Preview"
                  className="w-full h-44 object-cover border border-[#26262C]"
                />
                <button
                  type="button"
                  onClick={() => setEditingGallery({ ...editingGallery, imageUrl: '' })}
                  className="absolute top-2 right-2 p-1.5 bg-[#050506]/90 text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <label className="inline-flex items-center gap-2 text-xs text-[#E02826] cursor-pointer">
              <Upload className="w-4 h-4" />
              Choose Photo from Device
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImageUploadToEditor(f, (url) => setEditingGallery({ ...editingGallery, imageUrl: url }));
                }}
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="px-4 py-2 border border-[#26262C] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
              >
                Save Photo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customer Notes Modal */}
      {editingCustomer && (
        <div
          className="fixed inset-0 z-50 bg-[#050506]/90 flex items-center justify-center p-4"
          onClick={() => setEditingCustomer(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              await updateCustomerNotes(editingCustomer.uid, customerNoteDraft);
              await loadAdminData();
              setEditingCustomer(null);
              showNotice(`Updated notes for ${editingCustomer.name}.`);
            }}
            className="max-w-md w-full bg-[#111114] border border-[#26262C] p-6 space-y-4"
          >
            <h3 className="font-display text-2xl">{editingCustomer.name}</h3>
            <textarea
              rows={4}
              value={customerNoteDraft}
              onChange={(e) => setCustomerNoteDraft(e.target.value)}
              placeholder="Allergies, preferred placement, healing notes..."
              className="w-full p-3 bg-[#050506] border border-[#26262C] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="px-4 py-2 border border-[#26262C] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C81E1E] text-[#F3F1ED] text-xs font-semibold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
