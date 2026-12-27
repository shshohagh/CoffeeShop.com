import React, { useState, useMemo } from 'react';
import { Search, Plus, Check, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { INITIAL_MENU } from '../services/apiClient';
import { useCart } from '../context/CartContext';
import { useRouter } from '../context/RouterContext';
import { MenuItem } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../lib/images';

type CategoryFilter = 'all' | MenuItem['category'];
type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'name';

const CATEGORIES: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'hot', label: 'Hot Coffee' },
  { id: 'iced', label: 'Iced' },
  { id: 'espresso', label: 'Espresso' },
  { id: 'specials', label: 'Specials' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'beans', label: 'Whole Beans' },
];

export const MenuPage: React.FC = () => {
  const { addToCart, openCustomizer } = useCart();
  const { navigate } = useRouter();

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = INITIAL_MENU.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.dietary && item.dietary.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, item: MenuItem) => {
    e.stopPropagation();
    addToCart(item);
    setAddedId(item.id);
    window.setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="bg-[#FAF7F2]">
      {/* Hero Banner */}
      <section className="border-b border-[#EAE0D3] bg-[#F5EFE6]/70 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-3">
                Menu · Roasted Every 48 Hours
              </p>
              <h1
                className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#2C1810] leading-[1.08] tracking-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                Espresso, Slow Brews & Morning Bakery
              </h1>
              <p className="text-base sm:text-lg text-[#6B5E57] max-w-xl leading-relaxed">
                Every drink is dialed in each morning on our espresso bar and available hot, iced, or customized with oat and almond milk. Free local delivery on orders over $25.00.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#E6DACB] shadow-md h-64 sm:h-72 lg:h-full">
                <ResilientImage
                  src={IMAGES.espressoExtractionBarista}
                  alt="Double shot espresso pulling rich golden crema"
                  fallbackLabel="Espresso Bar"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#EAE0D3]">
            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-[#4A2E1F] text-white'
                      : 'bg-[#F1E9DF] text-[#5E524D] hover:bg-[#E7DAC9] hover:text-[#2C1810]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#8A7970] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search drinks, bakery, beans..."
                  aria-label="Search menu items"
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                />
              </div>

              <div className="relative shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#8A7970] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  aria-label="Sort menu items"
                  className="w-full sm:w-auto pl-9 pr-8 py-2 rounded-full bg-white border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A–Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Count Row */}
          <div className="flex items-center justify-between py-6 text-xs text-[#7A6B63]">
            <span>
              Showing <strong className="text-[#2C1810] tabular-nums">{filteredItems.length}</strong>{' '}
              {filteredItems.length === 1 ? 'item' : 'items'}
              {selectedCategory !== 'all' && ` in ${CATEGORIES.find((c) => c.id === selectedCategory)?.label}`}
            </span>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="font-semibold text-[#4A2E1F] hover:text-[#B86B35] underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Product Grid */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 px-6 bg-white rounded-2xl border border-[#EAE0D3]">
              <h2 className="font-display font-bold text-xl text-[#2C1810] mb-2">
                No menu items match your search
              </h2>
              <p className="text-sm text-[#7A6B63] mb-6">
                Try searching for cappuccino, espresso, cold brew, croissant, or whole beans.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-6 py-2.5 rounded-full bg-[#4A2E1F] text-white text-sm font-semibold hover:bg-[#382115] transition-colors"
              >
                Show All Items
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  onClick={() => openCustomizer(item)}
                  className="bg-white rounded-2xl overflow-hidden border border-[#E9DFD3] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer group"
                >
                  <div className="aspect-4/3 overflow-hidden bg-[#F2EAE0]">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#7A6B63] mb-1.5">
                        <span className="capitalize">{item.category}</span>
                        {item.dietary && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.dietary}</span>
                          </>
                        )}
                        {typeof item.calories === 'number' && item.calories > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.calories} kcal</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-3 mb-2">
                        <h2 className="font-display font-bold text-lg text-[#2C1810] group-hover:text-[#B86B35] transition-colors">
                          {item.name}
                        </h2>
                        <span className="font-semibold text-base text-[#4A2E1F] tabular-nums shrink-0">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>

                      <p className="text-sm text-[#6B5E57] leading-relaxed line-clamp-2 mb-5">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-4 border-t border-[#F3ECE3]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCustomizer(item);
                        }}
                        className="flex-1 py-2 px-4 rounded-full border border-[#D9C8B5] hover:bg-[#F5EFE6] text-xs font-semibold text-[#4A2E1F] transition-colors whitespace-nowrap"
                      >
                        Customize
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, item)}
                        aria-label={`Quick add ${item.name} to cart`}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        {addedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brewing Guide Callout */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#1B3B2B] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display font-bold text-2xl sm:text-3xl mb-2">
                Brewing Whole Beans at Home?
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                Check out our step-by-step V60 pour-over and espresso calibration guides written by our head roasters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('blog')}
              className="inline-flex items-center gap-2 bg-white hover:bg-[#F2ECE4] text-[#1B3B2B] font-semibold text-sm px-6 py-3 rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read Brew Guides</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
