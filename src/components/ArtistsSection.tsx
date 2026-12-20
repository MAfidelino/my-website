import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ShieldCheck, X } from 'lucide-react';
import { StudioImage } from './StudioImage';
import {
  ARTIST_FACEBOOK_URLS,
  ARTIST_PORTRAIT_URLS,
  LEGACY_ARTIST_PORTRAIT_FRAGMENTS,
} from '../data/seedData';
import { formatTime12h, type Artist } from '../types/studio';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface ArtistsSectionProps {
  artists: Artist[];
  onBookWithArtist: (artist: Artist) => void;
}

export function ArtistsSection({ artists, onBookWithArtist }: ArtistsSectionProps) {
  const [activeArtist, setActiveArtist] = useState<Artist | null>(null);

  const getFacebookUrl = (artist: Artist): string | undefined =>
    ARTIST_FACEBOOK_URLS[artist.id] ||
    (artist.instagramHandle?.startsWith('http') ? artist.instagramHandle : undefined);

  const getArtistPortrait = (artist: Artist): string | undefined => {
    const url = artist.imageUrl;
    const isLegacy =
      !url ||
      LEGACY_ARTIST_PORTRAIT_FRAGMENTS.some((fragment) => url.includes(fragment));
    if (isLegacy && ARTIST_PORTRAIT_URLS[artist.id]) {
      return ARTIST_PORTRAIT_URLS[artist.id];
    }
    return url;
  };

  return (
    <section id="artists" className="section-veil border-b border-[#26262C] py-20 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="space-y-2">
          <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
            GUATYES & Ink & Pierced · Pasay City
          </p>
          <h2
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase italic tracking-[0.01em] text-[#F3F1ED]"
            style={{ textWrap: 'balance' }}
          >
            Our{' '}
            <span className="font-brush not-italic font-normal lowercase text-[#A6A39D]">
              artists
            </span>
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 lg:gap-8 ${
            artists.length <= 2 ? 'md:grid-cols-2 max-w-4xl' : 'md:grid-cols-3'
          }`}
        >
          {artists.map((artist) => {
            const scheduleDays = artist.workingDays.map((d) => DAY_LABELS[d]).join(', ');
            const fbUrl = getFacebookUrl(artist);

            return (
              <article
                key={artist.id}
                className="flex flex-col border border-[#DC2626]/60 bg-[#0B0B0D]/88 overflow-hidden hover:border-[#E02826] transition-colors tattoo-glow-frame"
              >
                {/* Artist portrait displaying custom studio red-smoke framing cleanly */}
                <button
                  type="button"
                  onClick={() => setActiveArtist(artist)}
                  className="aspect-[4/5] w-full overflow-hidden bg-black cursor-pointer text-left block relative"
                >
                  <StudioImage
                    src={getArtistPortrait(artist)}
                    alt={`${artist.name} — ${artist.role}`}
                    fallbackTitle={artist.name}
                    className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#DC2626]/75" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0B0D] to-transparent" />
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div>
                      <p className="text-xs font-medium text-[#A6A39D]">{artist.role}</p>
                      <h3 className="font-display text-2xl sm:text-[28px] font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
                        {artist.name}
                      </h3>
                      {artist.id === 'marlo-guatno' && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E02826]">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          Owner · DOH-Certified Tattoo Studio
                        </p>
                      )}
                    </div>

                    {artist.specialties && artist.specialties.length > 0 && (
                      <p className="text-xs text-[#A6A39D] leading-relaxed">
                        {artist.specialties.join(' · ')}
                      </p>
                    )}

                    <p className="text-xs text-[#A6A39D] font-mono-tabular pt-1">
                      {scheduleDays} ·{' '}
                      <span className="text-[#E02826]">
                        {formatTime12h(`${String(artist.startHour).padStart(2, '0')}:00`)}–
                        {formatTime12h(`${String(artist.endHour).padStart(2, '0')}:00`)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#26262C]">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setActiveArtist(artist)}
                        className="text-xs font-medium text-[#A6A39D] hover:text-white transition-colors cursor-pointer"
                      >
                        Profile
                      </button>
                      {fbUrl && (
                        <a
                          href={fbUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#F3F1ED] hover:text-white transition-colors whitespace-nowrap"
                        >
                          Facebook
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookWithArtist(artist)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#C81E1E] hover:bg-[#DC2626] px-3.5 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book Session
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Artist Profile Modal — Monochrome B&W Blended Portrait */}
      {activeArtist && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveArtist(null)}
        >
          <div
            className="max-w-2xl w-full bg-[#111114] border border-[#3F3F46] overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:col-span-5 bg-black aspect-[4/5] sm:aspect-auto relative">
              <StudioImage
                src={getArtistPortrait(activeArtist)}
                alt={activeArtist.name}
                fallbackTitle={activeArtist.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#A6A39D]">{activeArtist.role}</p>
                    <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase italic tracking-[0.02em] text-[#F3F1ED]">
                      {activeArtist.name}
                    </h3>
                    {activeArtist.id === 'marlo-guatno' && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#E02826]">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        Owner · DOH-Certified Tattoo Studio
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Close artist profile"
                    onClick={() => setActiveArtist(null)}
                    className="w-8 h-8 inline-flex items-center justify-center border border-[#26262C] text-[#A6A39D] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {activeArtist.bio && (
                  <p className="text-sm text-[#A6A39D] leading-relaxed">{activeArtist.bio}</p>
                )}

                {activeArtist.specialties && activeArtist.specialties.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-[#F3F1ED] font-medium">Specialties</p>
                    <p className="text-xs text-[#A6A39D]">
                      {activeArtist.specialties.join(' · ')}
                    </p>
                  </div>
                )}

                {getFacebookUrl(activeArtist) && (
                  <a
                    href={getFacebookUrl(activeArtist)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F3F1ED] hover:text-white transition-colors border-b border-[#3F3F46] pb-0.5"
                  >
                    Visit{' '}
                    {activeArtist.id === 'bhea-marie-belocura'
                      ? 'Ink & Pierced'
                      : activeArtist.name}{' '}
                    on Facebook
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const chosen = activeArtist;
                  setActiveArtist(null);
                  onBookWithArtist(chosen);
                }}
                className="w-full py-3 bg-[#C81E1E] text-white text-sm font-semibold hover:bg-[#DC2626] transition-colors cursor-pointer"
              >
                Book Session with {activeArtist.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
