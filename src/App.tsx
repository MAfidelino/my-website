import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isBootstrappedAdmin, signInWithGoogle, testConnection } from './lib/firebase';
import {
  checkIsAdminUser,
  fetchArtists,
  fetchGallery,
  fetchServices,
  fetchStudioProfile,
} from './lib/studioApi';
import {
  DEFAULT_ARTISTS,
  DEFAULT_GALLERY,
  DEFAULT_SERVICES,
  DEFAULT_STUDIO_PROFILE,
} from './data/seedData';
import type { Artist, GalleryItem, StudioProfile, StudioService } from './types/studio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SmokeTattooBackdrop } from './components/SmokeTattooBackdrop';
import { StudioHeader } from './components/StudioHeader';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { GallerySection } from './components/GallerySection';
import { EbooksSection } from './components/EbooksSection';
import { ArtistsSection } from './components/ArtistsSection';
import { TATTOO_EBOOKS } from './data/ebooksData';
import { BookingSection } from './components/BookingSection';
import { ContactSection } from './components/ContactSection';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminViewActive, setAdminViewActive] = useState(false);
  const [adminAuthNotice, setAdminAuthNotice] = useState('');

  // Public catalog state (initialized with curated defaults for zero-latency first paint)
  const [profile, setProfile] = useState<StudioProfile>(DEFAULT_STUDIO_PROFILE);
  const [artists, setArtists] = useState<Artist[]>(DEFAULT_ARTISTS);
  const [services, setServices] = useState<StudioService[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);

  // Booking pre-selection handoffs
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>();
  const [preselectedArtistId, setPreselectedArtistId] = useState<string | undefined>();
  const [preselectedNote, setPreselectedNote] = useState<string | undefined>();

  const loadCatalog = useCallback(async (includeInactive = false) => {
    try {
      const [prof, artRes, svcRes, galRes] = await Promise.all([
        fetchStudioProfile(),
        fetchArtists(includeInactive),
        fetchServices(includeInactive),
        fetchGallery(),
      ]);
      setProfile(prof);
      setArtists(artRes.items);
      setServices(svcRes.items);
      setGallery(galRes.items);
      setIsCatalogSeeded(artRes.isSeeded || svcRes.isSeeded || galRes.isSeeded);
    } catch {
      // Keep graceful defaults visible if initial read fails before rules deploy
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadCatalog(false);

    const unsub = onAuthStateChanged(auth, async (current) => {
      setUser(current);
      if (current) {
        const admin = isBootstrappedAdmin(current) || (await checkIsAdminUser(current));
        setIsAdmin(admin);
      } else {
        setIsAdmin(false);
        setAdminViewActive(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadCatalog]);

  useEffect(() => {
    if (!authReady) return;
    if (adminViewActive && isAdmin) {
      void loadCatalog(true);
    }
  }, [adminViewActive, isAdmin, authReady, loadCatalog]);

  const scrollToSection = useCallback((sectionId: string) => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOpenAdmin = async () => {
    setAdminAuthNotice('');
    try {
      let current = user;
      if (!current) {
        current = await signInWithGoogle();
      }
      const admin = isBootstrappedAdmin(current) || (await checkIsAdminUser(current));
      setIsAdmin(admin);
      if (admin) {
        setAdminViewActive(true);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else {
        setAdminAuthNotice(
          'Signed in, but this account does not have studio administrator permissions.'
        );
      }
    } catch {
      // User closed sign-in popup
    }
  };

  const clearPreselection = useCallback(() => {
    setPreselectedServiceId(undefined);
    setPreselectedArtistId(undefined);
    setPreselectedNote(undefined);
  }, []);

  return (
    <ErrorBoundary>
      {adminViewActive && user && isAdmin ? (
        <AdminDashboard
          user={user}
          artists={artists}
          services={services}
          gallery={gallery}
          profile={profile}
          isCatalogSeeded={isCatalogSeeded}
          onRefreshCatalog={() => loadCatalog(true)}
          onExit={() => setAdminViewActive(false)}
        />
      ) : (
        <div className="relative min-h-screen bg-black text-[#F3F1ED]">
          <SmokeTattooBackdrop />
          <div className="relative z-10">
          <StudioHeader
            studioName={profile.studioName}
            onNavigate={scrollToSection}
            onOpenAdmin={handleOpenAdmin}
            isAdmin={isAdmin}
            adminViewActive={adminViewActive}
            onExitAdmin={() => setAdminViewActive(false)}
          />

          {adminAuthNotice && (
            <div className="bg-[#18181C] border-b border-amber-500/40 px-5 py-2.5 text-center text-xs text-amber-200 flex items-center justify-center gap-4">
              <span>{adminAuthNotice}</span>
              <button
                type="button"
                onClick={() => setAdminAuthNotice('')}
                className="underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          <main>
            <HeroSection
              profile={profile}
              onBookNow={() => scrollToSection('booking')}
              onViewGallery={() => scrollToSection('gallery')}
            />

            <AboutSection
              profile={profile}
              onBookNow={() => scrollToSection('booking')}
            />

            <ServicesSection
              services={services}
              onSelectServiceForBooking={(svc) => {
                setPreselectedServiceId(svc.id);
                scrollToSection('booking');
              }}
            />

            <GallerySection
              items={gallery}
              facebookUrl={profile.facebookUrl}
              onRequestSimilar={(item) => {
                if (item.artistId) setPreselectedArtistId(item.artistId);
                setPreselectedNote(`Inspired by portfolio piece: ${item.title} (${item.style}).`);
                scrollToSection('booking');
              }}
            />

            <EbooksSection ebooks={TATTOO_EBOOKS} />

            <ArtistsSection
              artists={artists}
              onBookWithArtist={(artist) => {
                setPreselectedArtistId(artist.id);
                scrollToSection('booking');
              }}
            />

            <BookingSection
              artists={artists}
              services={services}
              user={user}
              authReady={authReady}
              depositNote={profile.depositNote}
              preselectedServiceId={preselectedServiceId}
              preselectedArtistId={preselectedArtistId}
              preselectedNote={preselectedNote}
              onClearPreselection={clearPreselection}
              onOpenAdmin={handleOpenAdmin}
              isAdmin={isAdmin}
            />

            <ContactSection
              profile={profile}
              onNavigate={scrollToSection}
              onOpenAdmin={handleOpenAdmin}
              isAdmin={isAdmin}
            />
          </main>
          </div>
        </div>
      )}
    </ErrorBoundary>
  );
}
