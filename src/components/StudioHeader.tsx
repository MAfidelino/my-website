import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const LOGO_URL =
  '/assets/aistudio/691081337_2183890882373980_1563575005475859785_n.jpg_4f20d401.png';

interface StudioHeaderProps {
  studioName: string;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
  isAdmin: boolean;
  adminViewActive: boolean;
  onExitAdmin: () => void;
}

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'ebooks', label: 'E-Books' },
  { id: 'artists', label: 'Artists' },
  { id: 'contact', label: 'Contact' },
];

export function StudioHeader({
  studioName,
  onNavigate,
  onOpenAdmin,
  isAdmin,
  adminViewActive,
  onExitAdmin,
}: StudioHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    if (adminViewActive) {
      onExitAdmin();
      setTimeout(() => onNavigate(id), 50);
    } else {
      onNavigate(id);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-black/88 backdrop-blur-md border-b border-[#26262C]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: New high-res crimson logo + monochrome Glyptic wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
        >
          <img
            src={LOGO_URL}
            alt="Guatyes 1996 Tattoo Ink logo"
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <span className="chicano-brand text-2xl leading-none">{studioName.toUpperCase()}</span>
        </a>

        {/* Zone 2: 5 clean monochrome nav links */}
        <nav
          className="hidden md:flex items-center gap-8 font-display text-base font-semibold tracking-[0.06em] uppercase text-[#A6A39D]"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-white after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Crimson "Book Now" button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('booking')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 bg-[#C81E1E] text-white font-display text-sm font-bold tracking-[0.08em] uppercase hover:bg-[#DC2626] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] -skew-x-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="skew-x-6">Book Now</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-white border border-[#26262C] hover:border-white transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#26262C] bg-[#0B0B0D] px-5 py-5 space-y-2">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              className="block w-full text-left py-2.5 font-display text-xl font-semibold tracking-wider uppercase text-[#F3F1ED] border-b border-[#1D1D22] hover:text-white transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNav('booking')}
              className="w-full py-3 bg-[#C81E1E] text-white font-display text-base font-bold tracking-[0.08em] uppercase hover:bg-[#DC2626] transition-colors cursor-pointer"
            >
              Book Now
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (adminViewActive) {
                  onExitAdmin();
                } else {
                  onOpenAdmin();
                }
              }}
              className="w-full py-2.5 border border-[#26262C] text-sm text-[#A6A39D] hover:text-white hover:border-white transition-colors cursor-pointer"
            >
              {adminViewActive ? 'Back to Website' : isAdmin ? 'Admin Dashboard' : 'Studio Admin'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
