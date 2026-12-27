import React, { useState, useEffect, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight, ArrowRight, Expand } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/siteContent';
import { GalleryItem } from '../types';
import { useRouter } from '../context/RouterContext';
import { ResilientImage } from '../components/ResilientImage';

type GalleryCategory = 'all' | GalleryItem['category'];

const FILTER_TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Photos' },
  { id: 'drinks', label: 'Coffee & Drinks' },
  { id: 'roastery', label: 'Roastery' },
  { id: 'space', label: 'Café Space' },
  { id: 'bakery', label: 'Bakery' },
];

export const GalleryPage: React.FC = () => {
  const { navigate } = useRouter();
  const [category, setCategory] = useState<GalleryCategory>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (category === 'all') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === category);
  }, [category]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visibleItems.length]);

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] : null;

  return (
    <div className="bg-[#FAF7F2]">
      {/* Header */}
      <section className="border-b border-[#EAE0D3] bg-[#F5EFE6]/70 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-3">
                Gallery · 123 Coffee Street
              </p>
              <h1
                className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#2C1810] leading-[1.08] tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Inside the Café, Bar & Roastery
              </h1>
              <p className="text-base sm:text-lg text-[#6B5E57] leading-relaxed">
                Quiet morning pours, cast-iron roasting drops, flaky pastries warm from the deck oven, and sunlit corners made for lingering.
              </p>
            </div>
            <div className="text-xs text-[#7A6B63] tabular-nums shrink-0">
              {GALLERY_ITEMS.length} photographs · Updated December 2026
            </div>
          </div>
        </div>
      </section>

      {/* Filter Tabs & Grid */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-4 pb-8 mb-8 border-b border-[#EAE0D3]">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCategory(tab.id);
                    setActiveIndex(null);
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    category === tab.id
                      ? 'bg-[#4A2E1F] text-white'
                      : 'bg-[#F1E9DF] text-[#5E524D] hover:bg-[#E7DAC9] hover:text-[#2C1810]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#7A6B63] tabular-nums">
              {visibleItems.length} {visibleItems.length === 1 ? 'frame' : 'frames'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group relative text-left rounded-2xl overflow-hidden bg-[#EDE4D8] border border-[#E6DACB] focus-visible:outline-2 focus-visible:outline-[#4A2E1F] focus-visible:outline-offset-2"
              >
                <div className="aspect-4/3 overflow-hidden">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>

                {/* Scrim & Caption */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5 transition-opacity">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] text-white/80 mb-1">
                        {item.location} · {item.takenAt}
                      </p>
                      <h2 className="font-display font-bold text-lg text-white truncate">
                        {item.title}
                      </h2>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center shrink-0 opacity-90 group-hover:opacity-100 group-hover:bg-white group-hover:text-[#2C1810] transition-colors">
                      <Expand className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Visit Callout */}
          <div className="mt-16 pt-10 border-t border-[#EAE0D3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#2C1810]">
                See It in Person This Week
              </h2>
              <p className="text-sm text-[#6B5E57] mt-1">
                Open daily from 7:00 AM to 9:00 PM at 123 Coffee Street, New York.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Hours & Directions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#FAF7F2] rounded-3xl overflow-hidden shadow-2xl border border-[#E2D5C5]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-[#1B1411] aspect-16/10 max-h-[65vh] flex items-center justify-center overflow-hidden">
              <ResilientImage
                src={activeItem.image}
                alt={activeItem.title}
                fallbackLabel={activeItem.title}
                className="w-full h-full object-contain"
                loading="eager"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length)
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setActiveIndex((activeIndex + 1) % visibleItems.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs text-[#7A6B63] mb-1">
                  {activeItem.location} · {activeItem.takenAt} ·{' '}
                  <span className="tabular-nums">
                    {activeIndex + 1} / {visibleItems.length}
                  </span>
                </p>
                <h3 className="font-display font-bold text-xl text-[#2C1810] mb-1">
                  {activeItem.title}
                </h3>
                <p className="text-sm text-[#6B5E57] leading-relaxed">{activeItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(null);
                  navigate('menu');
                }}
                className="px-5 py-2.5 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Order From Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
