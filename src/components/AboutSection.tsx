import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { StudioImage } from './StudioImage';
import type { StudioProfile } from '../types/studio';

interface AboutSectionProps {
  profile: StudioProfile;
  onBookNow: () => void;
}

const STUDIO_STANDARDS = [
  {
    index: '01.',
    title: 'DOH-Certified Hygiene',
    description:
      'Marlo Fidelino Guatno, owner of GUATYES, runs a DOH-certified tattoo studio where every needle cartridge, ink cap, drape, and blade is sealed single-use.',
  },
  {
    index: '02.',
    title: 'Anatomy-First Placement',
    description:
      'We stencil and mirror every design to flow with bone structure, muscle movement, and long-term aging rather than flat flash sheets.',
  },
  {
    index: '03.',
    title: 'Direct Artist Collaboration',
    description:
      'Upload reference photos right inside your booking request so your artist prepares sizing, shading approach, and accurate session estimates.',
  },
];

export function AboutSection({ profile, onBookNow }: AboutSectionProps) {
  return (
    <section id="about" className="ink-smoke-soft border-b border-[#26262C] py-20 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Crimson-Outlined Frame — Saturated Tattooed Body */}
          <div className="lg:col-span-5 relative overflow-hidden border border-[#DC2626]/70 bg-black min-h-[380px] tattoo-glow-frame">
            <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#DC2626]/85 z-10" />
            <StudioImage
              src="/src/assets/images/guatyes_geisha_back_1797757407194.jpg"
              alt="Full-back Geisha, fan, pagoda, and Mount Fuji tattoo by GUATYES"
              fallbackTitle="Geisha & Mt. Fuji Back"
              className="w-full h-full object-cover object-center tattoo-cutout-photo"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/15" />
            <div className="absolute bottom-5 left-5 text-xs text-[#F3F1ED]/90">
              <span>Geisha & Mt. Fuji Back</span>
              <span className="mx-2 text-[#73737A]" aria-hidden="true">·</span>
              <span className="text-[#A6A39D]">GUATYES Signature Work</span>
            </div>
          </div>

          {/* Narrative Column — "About GUATYES" & numbers in crimson, everything else monochrome */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <div className="space-y-6">
              <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[#E02826]">
                About GUATYES
              </p>
              <h2
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase italic tracking-[0.01em] text-[#F3F1ED] leading-[1.02]"
                style={{ textWrap: 'balance' }}
              >
                {profile.aboutHeadline}
              </h2>
              <p className="text-[15px] text-[#A6A39D] leading-[1.7] max-w-[62ch]">
                {profile.aboutStory}
              </p>

              <div className="flex items-start gap-3 border-l-2 border-[#E02826] bg-black/65 px-4 py-3 max-w-[62ch]">
                <ShieldCheck className="w-5 h-5 text-[#E02826] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#F3F1ED]">
                    DOH-Certified Tattoo Studio
                  </p>
                  <p className="text-xs text-[#A6A39D] leading-relaxed">
                    Marlo Fidelino Guatno, owner of GUATYES, operates a Department of Health (DOH)
                    certified tattoo studio adhering to strict sterilization and client-safety
                    standards.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <a
                  href={profile.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F3F1ED] hover:text-white transition-colors border-b border-[#3F3F46] hover:border-white pb-1"
                >
                  Follow GUATYES on Facebook
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onBookNow}
                  className="text-sm font-medium text-[#A6A39D] hover:text-white transition-colors border-b border-[#26262C] hover:border-white pb-1 cursor-pointer"
                >
                  Schedule a consultation
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#26262C]">
              {STUDIO_STANDARDS.map((item) => (
                <div key={item.index} className="space-y-2">
                  <p className="font-mono-tabular text-xs font-semibold text-[#E02826]">
                    {item.index}
                  </p>
                  <h3 className="text-sm font-semibold text-[#F3F1ED]">{item.title}</h3>
                  <p className="text-xs text-[#A6A39D] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
