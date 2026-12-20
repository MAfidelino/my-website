import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { StudioImage } from './StudioImage';
import type { GalleryItem } from '../types/studio';

interface GallerySectionProps {
  items: GalleryItem[];
  facebookUrl: string;
  onRequestSimilar: (item: GalleryItem) => void;
}

const STYLE_FILTERS = [
  { id: 'all', label: 'All Works' },
  { id: 'Japanese / Color', label: 'Japanese / Color' },
  { id: 'Black & Grey', label: 'Black & Grey' },
  { id: 'Chicano & Script', label: 'Chicano & Script' },
  { id: 'Fine-Line & Floral', label: 'Fine-Line & Floral' },
  { id: 'Portraits', label: 'Portraits' },
  { id: 'piercing', label: 'Piercings' },
] as const;

type FilterId = (typeof STYLE_FILTERS)[number]['id'];

const INITIAL_VISIBLE = 12;

export function GallerySection({ items, facebookUrl, onRequestSimilar }: GallerySectionProps) {
  const [filter, setFilter] = useState<FilterId>('all');
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    if (filter === 'piercing') return items.filter((item) => item.category === 'piercing');
    return items.filter(
      (item) => item.style.toLowerCase() === filter.toLowerCase()
    );
  }, [items, filter]);

  const visibleItems =
    filter === 'all' && !showAll ? filtered.slice(0, INITIAL_VISIBLE) : filtered;
  const remainingCount = filtered.length - visibleItems.length;

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const isCutout = (url: string) => url.includes('/guatyes_');

  return (
    <section id="gallery" className="ink-smoke-soft border-b border-[#26262C] py-20 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
              Actual Studio Work · <span className="text-[#E02826]">{items.length}</span> Pieces
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase italic tracking-[0.01em] text-[#F3F1ED]"
              style={{ textWrap: 'balance' }}
            >
              Tattoo & Piercing{' '}
              <span className="font-brush not-italic font-normal lowercase text-[#A6A39D]">
                gallery
              </span>
            </h2>
          </div>

          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A6A39D] hover:text-white transition-colors whitespace-nowrap self-start lg:self-auto"
          >
            More on Facebook
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Pure Monochrome Style Filter Bar */}
        <div
          className="flex flex-wrap items-center gap-2 border-b border-[#26262C] pb-4"
          role="tablist"
          aria-label="Filter gallery by style"
        >
          {STYLE_FILTERS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab.id);
                  setShowAll(false);
                }}
                className={`px-3.5 py-1.5 text-xs font-display font-semibold tracking-[0.08em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F3F1ED] border-[#F3F1ED] text-black'
                    : 'bg-black/70 border-[#26262C] text-[#A6A39D] hover:text-white hover:border-[#73737A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Portfolio Grid — Saturated Tattoo Bodies inside Pure Monochrome Frames */}
        {visibleItems.length === 0 ? (
          <div className="border border-[#26262C] bg-[#0B0B0D]/70 p-10 text-center text-sm text-[#A6A39D]">
            No pieces in this style yet. Browse{' '}
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="text-white underline cursor-pointer"
            >
              All Works
            </button>{' '}
            to explore the full GUATYES archive.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item, idx) => {
              const featuredLead = idx === 0 && filter === 'all';
              const isolated = isCutout(item.imageUrl);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`group text-left overflow-hidden border border-[#DC2626]/60 bg-black hover:border-[#E02826] transition-all duration-300 tattoo-glow-frame cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E02826] ${
                    featuredLead ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                  }`}
                >
                  <div
                    className={`relative overflow-hidden w-full bg-black ${
                      featuredLead
                        ? 'aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[560px]'
                        : isolated
                          ? 'aspect-[3/4]'
                          : 'aspect-square'
                    }`}
                  >
                    <StudioImage
                      src={item.imageUrl}
                      alt={`${item.title} — ${item.style} by ${item.artistName}`}
                      fallbackTitle={item.title}
                      className={`w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] ${
                        isolated ? 'tattoo-cutout-photo' : 'tattoo-glow-photo'
                      }`}
                    />
                    <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#DC2626]/75 opacity-85 group-hover:opacity-100 transition-opacity" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#A6A39D]">
                        <span>{item.style}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#F3F1ED]/85">{item.artistName}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {remainingCount > 0 && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex items-center gap-2 px-7 py-3 border border-[#3F3F46] bg-black/85 font-display text-sm font-bold tracking-[0.12em] uppercase text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-black transition-colors cursor-pointer"
            >
              Show All <span className="text-[#E02826]">{filtered.length}</span> Pieces (
              <span className="text-[#E02826]">{remainingCount}</span> more)
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Monochrome Lightbox Modal — Saturated Tattooed Body Only */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#111114] border border-[#DC2626]/70 tattoo-glow-frame grid grid-cols-1 lg:grid-cols-12 overflow-hidden max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lg:col-span-7 bg-black flex items-center justify-center max-h-[55vh] lg:max-h-[82vh] overflow-hidden">
              <StudioImage
                src={selected.imageUrl}
                alt={selected.title}
                fallbackTitle={selected.title}
                className={`w-full h-full object-contain ${
                  isCutout(selected.imageUrl) ? 'tattoo-cutout-photo' : 'tattoo-glow-photo'
                }`}
              />
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-y-auto">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#A6A39D]">
                      {selected.category === 'tattoo' ? 'Tattoo Work' : 'Body Piercing'} ·{' '}
                      {selected.style}
                    </p>
                    <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase italic tracking-[0.02em] text-[#F3F1ED]">
                      {selected.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label="Close lightbox"
                    onClick={() => setSelected(null)}
                    className="w-9 h-9 inline-flex items-center justify-center border border-[#26262C] text-[#A6A39D] hover:text-white hover:border-white transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {selected.description && (
                  <p className="text-sm text-[#A6A39D] leading-relaxed">{selected.description}</p>
                )}

                <div className="border-t border-[#26262C] pt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#A6A39D]">Artist</span>
                    <span className="text-[#F3F1ED] font-medium">{selected.artistName}</span>
                  </div>
                  {selected.sessionTime && (
                    <div className="flex justify-between gap-4">
                      <span className="text-[#A6A39D]">Placement / Type</span>
                      <span className="font-mono-tabular text-[#F3F1ED]">
                        {selected.sessionTime}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const chosen = selected;
                  setSelected(null);
                  onRequestSimilar(chosen);
                }}
                className="w-full py-3 bg-[#F3F1ED] text-black text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
              >
                Request a Similar Piece
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
