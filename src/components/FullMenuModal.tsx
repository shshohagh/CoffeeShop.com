import React, { useState } from 'react';
import { X, Search, Plus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { INITIAL_MENU } from '../services/apiClient';
import { MenuItem } from '../types';

export const FullMenuModal: React.FC = () => {
  const { isFullMenuModalOpen, closeFullMenuModal, addToCart, openCustomizer } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  if (!isFullMenuModalOpen) return null;

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'hot', label: 'Hot Coffee' },
    { id: 'iced', label: 'Iced Drinks' },
    { id: 'espresso', label: 'Espresso Bar' },
    { id: 'specials', label: 'Specials' },
    { id: 'bakery', label: 'Bakery' },
  ];

  const filteredItems = INITIAL_MENU.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleQuickAdd = (item: MenuItem) => {
    addToCart(item);
    setJustAddedId(item.id);
    setTimeout(() => setJustAddedId(null), 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-4xl w-full max-h-[90vh] shadow-2xl border border-[#E2D5C5] relative flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-6 bg-[#FAF7F2] border-b border-[#EAE0D3] shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EAE0D3] text-[#6B4B35]">
                Full Café Catalog
              </span>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1810] mt-1">
                Our Complete Drink & Bakery Menu
              </h3>
            </div>
            <button
              onClick={closeFullMenuModal}
              className="p-2 rounded-full hover:bg-[#EFE8DF] text-[#6B5E57] transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Search & Category Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#8A7970] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search coffee or bakery..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-[#4A2E1F] text-white shadow-xs'
                      : 'bg-white border border-[#D9C8B5] text-[#5E524D] hover:bg-[#F2ECE4]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Menu Catalog Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredItems.length === 0 ? (
            <div className="text-center py-16 text-[#7A6B63] space-y-2">
              <p className="font-bold text-sm">No items found matching "{searchQuery}"</p>
              <p className="text-xs">Try searching for cappuccino, latte, cold brew, or croissant.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-[#EBE1D4] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-[#F5EFE8] mb-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      {item.calories && (
                        <span className="absolute top-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {item.calories} kcal
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-display font-bold text-base text-[#2C1810]">
                        {item.name}
                      </h4>
                      <span className="font-semibold text-sm text-[#5A3825] tabular-nums">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>

                    <p className="text-xs text-[#7A6B63] line-clamp-2 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#F2ECE4]">
                    <button
                      onClick={() => {
                        closeFullMenuModal();
                        openCustomizer(item);
                      }}
                      className="flex-1 py-1.5 px-3 rounded-full border border-[#D9C8B5] hover:bg-[#F2ECE4] text-xs font-semibold text-[#4A2E1F] transition-colors"
                    >
                      Customize
                    </button>
                    <button
                      onClick={() => handleQuickAdd(item)}
                      className="w-8 h-8 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white flex items-center justify-center transition-all shrink-0"
                    >
                      {justAddedId === item.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#FAF7F2] border-t border-[#EAE0D3] flex items-center justify-between text-xs text-[#7A6B63]">
          <span>Free delivery on all local orders over $25.00</span>
          <button
            onClick={closeFullMenuModal}
            className="px-5 py-2 rounded-full bg-[#4A2E1F] text-white font-semibold hover:bg-[#382115]"
          >
            Close Menu
          </button>
        </div>

      </div>
    </div>
  );
};
