import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../lib/images';

export const MiddlePromoBanner: React.FC = () => {
  const { openCart } = useCart();

  return (
    <section className="py-8 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-[#1B3B2B] text-white overflow-hidden shadow-xl p-8 sm:p-10 lg:p-12">
          {/* Subtle background ambient light */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#28573F]/40 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            
            {/* Left Image & Text Combo */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-6 max-w-2xl">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-lg border-2 border-white/20 shrink-0 bg-black/20">
                <img
                  src={IMAGES.heroCappuccinoLatteArt}
                  alt="Hot morning coffee cup"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>

              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight mb-2 text-white">
                  Start Your Day with Great Coffee
                </h2>
                <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                  Get your favorite coffee delivered or enjoy it in our café. Order online in under 60 seconds.
                </p>
              </div>
            </div>

            {/* Right Action Button */}
            <div className="shrink-0 w-full sm:w-auto flex justify-center sm:justify-end">
              <button
                onClick={openCart}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white hover:bg-[#F2ECE4] text-[#1B3B2B] font-bold px-8 py-3.5 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl hover:translate-y-[-1px] active:translate-y-[0px] whitespace-nowrap"
              >
                <span>Order Now</span>
                <ArrowRight className="w-4 h-4 text-[#1B3B2B]" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
