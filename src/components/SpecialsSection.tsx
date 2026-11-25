import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MenuItem } from '../types';

export const SpecialsSection: React.FC = () => {
  const { openCustomizer } = useCart();

  const specialItems: MenuItem[] = [
    {
      id: 'caramel-macchiato',
      name: 'Caramel Macchiato',
      category: 'specials',
      price: 5.99,
      description: 'Layered steamed milk, rich espresso shot, and buttery salted caramel drizzle.',
      image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    },
    {
      id: 'vanilla-latte',
      name: 'Vanilla Latte',
      category: 'specials',
      price: 5.49,
      description: 'Bourbon vanilla bean infusion with silky microfoam and double espresso.',
      image: '/src/assets/images/hero_cappuccino_latte_art_1794499928007.jpg',
    },
    {
      id: 'cold-brew',
      name: 'Cold Brew',
      category: 'iced',
      price: 4.99,
      description: '20-hour steeped slow extraction, ultra smooth with chocolate undertones.',
      image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    },
  ];

  return (
    <section id="specials" className="py-20 lg:py-28 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Specials Details & Quick Item Selector */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAE0D3] border border-[#D9C8B5] text-xs font-semibold text-[#6B4B35] tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
              <span>Our Specials</span>
            </div>

            {/* Headline */}
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] tracking-tight mb-4" style={{ textWrap: 'balance' }}>
              Perfect Blend
              <br />
              for Every Taste
            </h2>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[#6B5E57] mb-8 leading-relaxed max-w-lg">
              From rich espresso to creamy latte, we've got something for everyone. Handcrafted daily with fresh milk and house-made syrups.
            </p>

            {/* Mini Item Cards with Arrow Button */}
            <div className="flex flex-col gap-3.5 w-full max-w-lg">
              {specialItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openCustomizer(item)}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-white hover:bg-[#F5EFE8] border border-[#EBE1D4] hover:border-[#D5C2AF] transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#E8DDD0] shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#2C1810] group-hover:text-[#B86B35] transition-colors">
                        {item.name}
                      </h3>
                      <div className="text-sm font-semibold text-[#5A3825] tabular-nums">
                        ${item.price.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="w-9 h-9 rounded-full bg-[#F5EFE6] group-hover:bg-[#4A2E1F] text-[#4A2E1F] group-hover:text-white flex items-center justify-center transition-all duration-200 shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Tall Glass of Layered Iced Caramel Macchiato */}
          <div className="lg:col-span-6 relative flex justify-center">
            <div className="relative w-full max-w-md lg:max-w-none">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F0E4D7] bg-[#E8DDD0]">
                <img
                  src="/src/assets/images/iced_caramel_macchiato_1794499937755.jpg"
                  alt="Tall glass of iced caramel macchiato with whipped cream and caramel drizzle"
                  className="w-full h-[440px] sm:h-[520px] object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>

              {/* Floating review/rating pill */}
              <div className="absolute top-6 right-6 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-[#E8DCCF] flex items-center gap-2 text-xs font-bold text-[#2C1810]">
                <span className="text-amber-500">★</span>
                <span>4.9 / 5.0 (820+ ratings)</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
