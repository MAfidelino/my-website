import { BookOpen, Download, ExternalLink } from 'lucide-react';
import type { TattooEbook } from '../data/ebooksData';

interface EbooksSectionProps {
  ebooks: TattooEbook[];
}

export function EbooksSection({ ebooks }: EbooksSectionProps) {
  const isSingle = ebooks.length === 1;

  return (
    <section
      id="ebooks"
      className="relative section-veil border-b border-[#26262C] py-20 lg:py-24"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#26262C]">
          <div className="space-y-3 max-w-[64ch]">
            <p className="inline-flex items-center gap-2 font-display text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
              <BookOpen className="w-4 h-4 text-[#E02826]" />
              Free Reference Library
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[0.02em] leading-none text-[#F3F1ED]">
              Free Tattoo Idea <span className="text-[#E02826]">E-Books</span>
            </h2>
            <p className="text-[15px] text-[#A6A39D] leading-[1.65]">
              Browse and download free tattoo flash and design reference books straight to your
              phone or tablet. Pick a concept you like and bring it to your consultation at{' '}
              <span className="text-[#F3F1ED]">GUATYES</span> so we can customize it to fit you.
            </p>
          </div>
          <div className="text-left md:text-right shrink-0">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#A6A39D]">
              Available Now
            </p>
            <p className="font-display text-3xl font-extrabold text-[#E02826] tabular-nums leading-tight">
              {ebooks.length} {ebooks.length === 1 ? 'Book' : 'Books'}
            </p>
          </div>
        </div>

        {/* Book Shelf — featured horizontal card when 1 book, balanced grid as more are added */}
        {isSingle ? (
          <div className="mt-12">
            {ebooks.map((book) => (
              <article
                key={book.id}
                className="relative grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 bg-black/75 border border-[#DC2626]/65 p-6 sm:p-8 lg:p-10 tattoo-glow-frame transition-shadow duration-300"
              >
                <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#DC2626]/90" />

                {/* Cover Artwork */}
                <div className="md:col-span-5 lg:col-span-4 flex justify-center md:justify-start">
                  <a
                    href={book.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block w-full max-w-[300px] aspect-[2/3] overflow-hidden border border-[#DC2626]/60 bg-[#0B0B0D] shadow-[0_18px_40px_rgba(0,0,0,0.9)]"
                  >
                    <img
                      src={book.coverUrl}
                      alt={`${book.title}${book.subtitle ? ` — ${book.subtitle}` : ''} cover`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                        Open PDF Preview
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </a>
                </div>

                {/* Book Details & Download Actions */}
                <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-between gap-8 py-1">
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#A6A39D]">
                        Free PDF Download · Edition <span className="text-[#E02826]">{book.year}</span>
                      </p>
                      <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-[0.02em] leading-[0.98] text-[#F3F1ED]">
                        {book.title}
                      </h3>
                      {book.subtitle && (
                        <p className="font-display text-lg sm:text-xl font-semibold uppercase tracking-[0.08em] text-[#A6A39D]">
                          {book.subtitle}
                        </p>
                      )}
                      <p className="text-sm text-[#A6A39D]">
                        By <span className="text-[#F3F1ED]">{book.author}</span>
                      </p>
                    </div>

                    <p className="text-[15px] text-[#A6A39D] leading-[1.7] max-w-[60ch]">
                      {book.description}
                    </p>

                    {/* Specs Strip */}
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3 py-4 border-y border-[#26262C]">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#A6A39D]">Pages</p>
                        <p className="font-display text-2xl font-bold text-[#E02826] tabular-nums">
                          {book.pages}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#A6A39D]">Format</p>
                        <p className="font-display text-2xl font-bold text-[#F3F1ED]">PDF</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#A6A39D]">File Size</p>
                        <p className="font-display text-2xl font-bold text-[#E02826] tabular-nums">
                          {book.fileSizeLabel}
                        </p>
                      </div>
                    </div>

                    {/* Included Themes */}
                    <div className="space-y-2.5">
                      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#A6A39D]">
                        Inside This Book
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-xs text-[#F3F1ED]/90">
                        {book.topics.map((topic) => (
                          <span key={topic} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-[#E02826] shrink-0" aria-hidden="true" />
                            <span>{topic}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href={book.pdfUrl}
                      download={book.downloadFilename}
                      className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C81E1E] text-white font-display text-base font-bold tracking-[0.08em] uppercase hover:bg-[#DC2626] transition-colors duration-150 whitespace-nowrap shrink-0 -skew-x-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span className="skew-x-6 inline-flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        Download Free PDF
                      </span>
                    </a>

                    <a
                      href={book.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-6 py-3.5 border border-[#3F3F46] bg-black/70 font-display text-base font-semibold tracking-[0.08em] uppercase text-[#F3F1ED] hover:border-white hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 -skew-x-6"
                    >
                      <span className="skew-x-6 inline-flex items-center gap-2">
                        Preview Book
                        <ExternalLink className="w-4 h-4" />
                      </span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div
            className={`mt-12 grid grid-cols-1 gap-8 ${
              ebooks.length === 2
                ? 'md:grid-cols-2 max-w-[960px] mx-auto'
                : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {ebooks.map((book) => (
              <article
                key={book.id}
                className="relative flex flex-col bg-black/75 border border-[#DC2626]/65 tattoo-glow-frame transition-shadow duration-300 overflow-hidden"
              >
                <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#DC2626]/90 z-10" />

                <a
                  href={book.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-[4/5] w-full overflow-hidden bg-[#09090B] border-b border-[#26262C] p-4"
                >
                  <img
                    src={book.coverUrl}
                    alt={`${book.title}${book.subtitle ? ` — ${book.subtitle}` : ''} cover`}
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                      Open PDF Preview
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </a>

                <div className="flex flex-1 flex-col justify-between gap-6 p-6">
                  <div className="space-y-3">
                    <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#A6A39D]">
                      <span className="text-[#E02826]">{book.pages}</span> Pages ·{' '}
                      <span className="text-[#E02826]">{book.fileSizeLabel}</span> · PDF
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.02em] leading-tight text-[#F3F1ED]">
                      {book.title}
                    </h3>
                    {book.subtitle && (
                      <p className="font-display text-sm font-semibold uppercase tracking-[0.06em] text-[#A6A39D]">
                        {book.subtitle}
                      </p>
                    )}
                    <p className="text-xs text-[#A6A39D]">
                      By <span className="text-[#F3F1ED]">{book.author}</span> · {book.year}
                    </p>
                    <p className="text-sm text-[#A6A39D] leading-[1.6]">{book.description}</p>

                    <div className="pt-3 border-t border-[#26262C] space-y-2">
                      <p className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#A6A39D]">
                        Inside This Book
                      </p>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-[#F3F1ED]/90">
                        {book.topics.map((topic) => (
                          <span key={topic} className="flex items-start gap-2 leading-snug">
                            <span
                              className="w-1.5 h-1.5 bg-[#E02826] shrink-0 mt-1.5"
                              aria-hidden="true"
                            />
                            <span>{topic}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <a
                      href={book.pdfUrl}
                      download={book.downloadFilename}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#C81E1E] text-white font-display text-sm font-bold tracking-[0.08em] uppercase hover:bg-[#DC2626] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      Download Free
                    </a>
                    <a
                      href={book.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Preview ${book.title}`}
                      className="inline-flex items-center justify-center w-11 h-11 border border-[#3F3F46] text-[#F3F1ED] hover:border-white hover:text-white transition-colors shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
