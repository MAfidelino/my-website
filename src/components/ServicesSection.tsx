import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Tag } from 'lucide-react';
import { PIERCING_PROMO } from '../data/seedData';
import type { StudioService } from '../types/studio';

interface ServicesSectionProps {
  services: StudioService[];
  onSelectServiceForBooking: (service: StudioService) => void;
}

export function ServicesSection({ services, onSelectServiceForBooking }: ServicesSectionProps) {
  const [filter, setFilter] = useState<'all' | 'tattoo' | 'piercing'>('all');

  const tattooServices = services.filter((s) => s.category === 'tattoo');
  const piercingServices = services.filter((s) => s.category === 'piercing');

  const earPiercings = piercingServices.filter((s) =>
    (s.description || '').toLowerCase().startsWith('ear')
  );
  const facialPiercings = piercingServices.filter((s) =>
    (s.description || '').toLowerCase().startsWith('facial')
  );
  const bodySurfacePiercings = piercingServices.filter(
    (s) =>
      !(s.description || '').toLowerCase().startsWith('ear') &&
      !(s.description || '').toLowerCase().startsWith('facial')
  );

  const renderTattooGroup = (list: StudioService[]) => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#26262C]">
        <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
          Tattoo Services
        </h3>
        <p className="text-xs text-[#A6A39D]">
          Final quote depends on placement, scale, and detail
        </p>
      </div>

      <div className="divide-y divide-[#1D1D22]">
        {list.map((service, idx) => (
          <div
            key={service.id}
            className="group py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start hover:bg-[#111114]/60 transition-colors -mx-3 px-3"
          >
            <div className="md:col-span-6 space-y-1.5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tabular text-xs font-semibold text-[#E02826]">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <h4 className="text-lg font-semibold text-[#F3F1ED]">{service.name}</h4>
              </div>
              {service.description && (
                <p className="text-sm text-[#A6A39D] leading-relaxed pl-7 max-w-[52ch]">
                  {service.description}
                </p>
              )}
            </div>

            <div className="md:col-span-3 pl-7 md:pl-0 md:text-right space-y-1">
              <p className="font-mono-tabular text-sm font-semibold text-[#E02826]">
                {service.priceLabel}
              </p>
              <p className="text-xs text-[#A6A39D] tabular-nums">
                Approx. <span className="text-[#E02826]">{service.durationMinutes}</span> min
              </p>
            </div>

            <div className="md:col-span-3 pl-7 md:pl-0 flex md:justify-end">
              <button
                type="button"
                onClick={() => onSelectServiceForBooking(service)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#C81E1E] hover:bg-[#DC2626] px-4 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book Service
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPiercingSubgroup = (heading: string, list: StudioService[]) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-3">
        <h4 className="font-display text-lg font-bold uppercase tracking-[0.1em] text-[#F3F1ED]">
          {heading}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2 border-t border-[#26262C] pt-3">
          {list.map((service) => (
            <div
              key={service.id}
              className="py-3 border-b border-[#1D1D22] flex items-center justify-between gap-3 group hover:bg-[#111114]/60 px-2 -mx-2 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F3F1ED] truncate">{service.name}</p>
                {service.description && (
                  <p className="text-xs text-[#A6A39D] truncate">
                    {service.description.replace(/^(Ear|Facial|Body|Surface)\s*·\s*/i, '')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-tabular text-sm font-bold text-[#E02826]">
                  {service.priceLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectServiceForBooking(service)}
                  aria-label={`Book ${service.name}`}
                  className="inline-flex items-center justify-center px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide bg-[#C81E1E] text-white hover:bg-[#DC2626] transition-colors cursor-pointer"
                >
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <section id="services" className="section-veil border-b border-[#26262C] py-20 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
              Services & Transparent Rates
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase italic tracking-[0.01em] text-[#F3F1ED]"
              style={{ textWrap: 'balance' }}
            >
              Tattoo & Piercing{' '}
              <span className="font-brush not-italic font-normal lowercase text-[#A6A39D]">
                menu
              </span>
            </h2>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#0B0B0D] border border-[#26262C] self-start md:self-auto"
            role="tablist"
            aria-label="Filter services by category"
          >
            {(
              [
                { id: 'all', label: 'All Services' },
                { id: 'tattoo', label: 'Tattoos' },
                { id: 'piercing', label: 'Piercings' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#F3F1ED] text-black font-semibold'
                    : 'text-[#A6A39D] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-16">
          {(filter === 'all' || filter === 'tattoo') && renderTattooGroup(tattooServices)}

          {(filter === 'all' || filter === 'piercing') && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#26262C]">
                <div>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[0.03em] text-[#F3F1ED]">
                    Body Piercing Services
                  </h3>
                  <p className="text-xs text-[#A6A39D] mt-1">
                    {PIERCING_PROMO.pageLabel} · {PIERCING_PROMO.location}
                  </p>
                </div>
                <a
                  href={PIERCING_PROMO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#F3F1ED] hover:text-white transition-colors whitespace-nowrap"
                >
                  Ink & Pierced FB Page
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Monochrome Promo Strip — only "₱100 OFF" in crimson */}
              <div className="border border-[#26262C] bg-[#0B0B0D]/85 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C81E1E] text-white font-display text-sm font-extrabold uppercase tracking-[0.06em] shrink-0">
                    <Tag className="w-3.5 h-3.5" />
                    {PIERCING_PROMO.highlight}
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-display text-lg font-bold uppercase tracking-[0.04em] text-[#F3F1ED] leading-tight">
                      {PIERCING_PROMO.title}
                    </p>
                    <p className="text-xs text-[#A6A39D]">{PIERCING_PROMO.subtitle}</p>
                  </div>
                </div>
                <a
                  href={PIERCING_PROMO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-[#3F3F46] text-xs font-semibold text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-black transition-colors whitespace-nowrap shrink-0"
                >
                  Message for Promo
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Clean Grouped Price List Grid (all 25 placements) */}
              <div className="space-y-10">
                {renderPiercingSubgroup('Ear Piercings', earPiercings)}
                {renderPiercingSubgroup('Nose, Lip & Eyebrow', facialPiercings)}
                {renderPiercingSubgroup('Body, Dermal & Surface', bodySurfacePiercings)}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
