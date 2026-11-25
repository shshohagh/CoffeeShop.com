import React, { useState } from 'react';
import { ArrowRight, Plus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MenuItem } from '../types';

export const MenuSection: React.FC = () => {
  const { addToCart, openCustomizer, openFullMenuModal } = useCart();
  const [addedItemId, setAddedItemId] = useState<string | null>(null);

  // The 4 prominent items displayed on the wireframe
  const specialMenuItems: MenuItem[] = [
    {
      id: 'cappuccino',
      name: 'Cappuccino',
      category: 'hot',
      price: 4.99,
      description: 'Velvety espresso with rich microfoam and floral rosette art.',
      image: '/src/assets/images/hero_cappuccino_latte_art_1794499928007.jpg',
    },
    {
      id: 'iced-coffee',
      name: 'Iced Coffee',
      category: 'iced',
      price: 4.99,
      description: 'Slow-brewed dark roast poured over clear ice with cream.',
      image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    },
    {
      id: 'espresso',
      name: 'Espresso',
      category: 'espresso',
      price: 3.99,
      description: 'Intense double shot arabica extraction with golden hazelnut crema.',
      image: '/src/assets/images/hero_cappuccino_latte_art_1794499928007.jpg',
    },
    {
      id: 'mocha',
      name: 'Mocha',
      category: 'hot',
      price: 5.49,
      description: 'Dark Belgian chocolate, espresso, steamed milk & fresh cream.',
      image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    },
  ];

  const handleQuickAdd = (e: React.MouseEvent, item: MenuItem) => {
    e.stopPropagation();
    addToCart(item);
    setAddedItemId(item.id);
    setTimeout(() => setAddedItemId(null), 1200);
  };

  return (
    <section id="menu" className="py-20 lg:py-24 bg-[#F8F3EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAE0D3] border border-[#D9C8B5] text-xs font-semibold text-[#6B4B35] tracking-wide mb-4">
            <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
            <span>Our Menu</span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] tracking-tight">
            Our Special Menu
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B5E57] max-w-md">
            Prepared fresh by our champion baristas using only ethically harvested beans.
          </p>
        </div>

        {/* 4 Cards Grid - Exactly matching wireframe layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12">
          {specialMenuItems.map((item) => (
            <div
              key={item.id}
              onClick={() => openCustomizer(item)}
              className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-xl border border-[#E9E0D4] transition-all duration-300 hover:translate-y-[-4px] flex flex-col justify-between group cursor-pointer"
            >
              {/* Product Photo */}
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#F5EFE8] mb-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <button
                  onClick={(e) => handleQuickAdd(e, item)}
                  aria-label={`Add ${item.name} to cart`}
                  className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white flex items-center justify-center shadow-md transition-all duration-200 hover:scale-110 active:scale-95"
                >
                  {addedItemId === item.id ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Title & Price */}
              <div className="text-center pt-1 pb-2">
                <h3 className="font-display font-bold text-lg text-[#2C1810] group-hover:text-[#B86B35] transition-colors">
                  {item.name}
                </h3>
                <div className="font-sans font-semibold text-[#5A3825] text-base mt-1 tabular-nums">
                  ${item.price.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View Full Menu Button */}
        <div className="flex justify-center">
          <button
            onClick={openFullMenuModal}
            className="inline-flex items-center gap-2.5 bg-[#1B3B2B] hover:bg-[#142D21] text-white font-semibold px-8 py-3.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[0px]"
          >
            <span>View Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
