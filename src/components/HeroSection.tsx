import { ArrowDownRight, ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { StudioImage } from './StudioImage';
import { GuatyesWordmark } from './GuatyesWordmark';
import type { StudioProfile } from '../types/studio';

const LOGO_URL =
  '/assets/aistudio/691081337_2183890882373980_1563575005475859785_n.jpg_4f20d401.png';

interface HeroSectionProps {
  profile: StudioProfile;
  onBookNow: () => void;
  onViewGallery: () => void;
}

const SLICE_PANELS = [
  {
    src: '/src/assets/images/guatyes_mandala_sleeve_1797757409480.jpg',
    alt: 'Black and grey mandala, nautical star, and honeycomb sleeve tattoo by GUATYES',
    label: 'Black & Grey',
  },
  {
    src: '/src/assets/images/guatyes_hannya_mask_1797757408138.jpg',
    alt: 'Crimson and teal Hannya Oni mask thigh tattoo by GUATYES',
    label: 'Color Masks',
  },
  {
    src: '/src/assets/images/guatyes_koi_sleeve_1797757406502.jpg',
    alt: 'Koi fish, red sakura, and pagoda sleeve tattoo by GUATYES',
    label: 'Neo-Japanese',
  },
];

export function HeroSection({ profile, onBookNow, onViewGallery }: HeroSectionProps) {
  return (
    <section id="home" className="relative ink-smoke-bg border-b border-[#26262C] overflow-hidden">
      <div className="relative max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Dramatic Monochrome Column with Selective Crimson Accents */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10 py-2 lg:py-4">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={LOGO_URL}
                  alt="Guatyes 1996 Tattoo Ink emblem"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover shrink-0 shadow-[0_8px_28px_rgba(0,0,0,0.9)]"
                />
                <div className="space-y-1 min-w-0">
                  <p className="font-display text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
                    Est. <span className="text-[#E02826]">1996</span> · Tattoo & Piercing
                  </p>
                  <h1 className="leading-none">
                    <GuatyesWordmark text={profile.studioName} size="hero" />
                  </h1>
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-display font-extrabold italic uppercase text-white text-3xl sm:text-4xl leading-none tracking-[0.02em]">
                  <span className="text-white">Open</span>{' '}
                  <span className="font-brush not-italic font-normal lowercase text-[#E02826] inline-block pr-2">
                    schedule
                  </span>
                </p>
                {/* Crimson brush underline slash */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 18"
                  className="w-56 sm:w-72 h-3 text-[#E02826]"
                  fill="none"
                >
                  <path
                    d="M4 13C82 4 210 2 356 8C280 9 148 11 18 16"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="font-display text-lg sm:text-xl font-semibold tracking-[0.12em] uppercase text-[#F3F1ED]">
                Book your tattoo session now
              </p>

              <p className="text-[15px] text-[#A6A39D] leading-[1.65] max-w-[44ch]">
                Turn your ideas into permanent art with Marlo Fidelino Guatno and body piercer Bhea
                Marie Belocura (Ink & Pierced) at Naia Park, Pasay City. Sterile single-use gear,
                sharp linework, and live appointment locking to prevent double bookings.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBookNow}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C81E1E] text-white font-display text-base font-bold tracking-[0.08em] uppercase hover:bg-[#DC2626] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer -skew-x-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span className="skew-x-6 inline-flex items-center gap-2">
                    Book Session
                    <ArrowDownRight className="w-4 h-4" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onViewGallery}
                  className="inline-flex items-center gap-1.5 px-6 py-3.5 border border-[#3F3F46] bg-black/70 font-display text-base font-semibold tracking-[0.08em] uppercase text-[#F3F1ED] hover:border-white hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer -skew-x-6"
                >
                  <span className="skew-x-6">View Portfolio</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#A6A39D]">
                <span>{profile.hoursText}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={profile.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#F3F1ED] hover:text-white transition-colors whitespace-nowrap"
                >
                  Facebook Page
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Diagonal 3-Panel Collage — Monochrome Frame, Saturated Tattooed Bodies Only */}
          <div className="lg:col-span-7 grid grid-cols-3 gap-2 sm:gap-2.5 min-h-[340px] sm:min-h-[440px] lg:min-h-[500px] items-stretch">
            {SLICE_PANELS.map((panel, idx) => (
              <div
                key={panel.label}
                className="relative overflow-hidden border border-[#DC2626]/70 bg-black group tattoo-glow-frame transition-shadow duration-300"
                style={{
                  clipPath:
                    idx === 0
                      ? 'polygon(0 0, 100% 0, 92% 100%, 0 100%)'
                      : idx === 1
                        ? 'polygon(8% 0, 100% 0, 92% 100%, 0 100%)'
                        : 'polygon(8% 0, 100% 0, 100% 100%, 0 100%)',
                }}
              >
                <StudioImage
                  src={panel.src}
                  alt={panel.alt}
                  fallbackTitle={panel.label}
                  loading="eager"
                  className="w-full h-full object-cover object-center tattoo-cutout-photo transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#DC2626]/85" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/15" />
                <div className="absolute bottom-4 left-4 right-3">
                  <p className="font-display text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#F3F1ED]">
                    {panel.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Full-Width Monochrome Proof Bar */}
        <div className="mt-10 pt-8 border-t border-[#26262C] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#F3F1ED] shrink-0 mt-1" strokeWidth={1.75} />
            <div>
              <p className="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] uppercase text-[#F3F1ED]">
                Professional Artists
              </p>
              <p className="mt-0.5 text-xs text-[#A6A39D]">
                Blackwork, realism, Neo-Japanese & fine-line
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#F3F1ED] shrink-0 mt-1" strokeWidth={1.75} />
            <div>
              <p className="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] uppercase text-[#F3F1ED]">
                High Quality Work
              </p>
              <p className="mt-0.5 text-xs text-[#A6A39D]">
                Single-use needles & sterile barrier setup
              </p>
            </div>
          </div>
          <div>
            <p className="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] uppercase text-[#F3F1ED]">
              ASTM F-<span className="text-[#E02826]">136</span> Titanium
            </p>
            <p className="mt-0.5 text-xs text-[#A6A39D]">
              Implant-grade jewelry & curated ear stacks
            </p>
          </div>
          <div>
            <p className="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] uppercase text-[#F3F1ED]">
              Zero Double Booking
            </p>
            <p className="mt-0.5 text-xs text-[#A6A39D]">
              Real-time slot locking directly from our studio
            </p>
          </div>
        </div>

        {/* Signature sign-off line — only "Art" in crimson */}
        <p className="mt-8 text-center font-brush text-xl sm:text-2xl text-[#F3F1ED]/90">
          Let&apos;s Turn Your Ideas Into <span className="text-[#E02826]">Art</span>
        </p>
      </div>
    </section>
  );
}
