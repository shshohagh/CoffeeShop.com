import React from 'react';
import { ArrowRight, Coffee } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const BottomCTASection: React.FC = () => {
  const { openCart } = useCart();

  return (
    <section className="py-12 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-[#1B3B2B] text-white overflow-hidden shadow-2xl p-8 sm:p-10 lg:p-12">
          {/* Subtle background ambient ring */}
          <div className="absolute top-0 right-1/3 w-72 h-72 bg-[#2D6045]/40 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            
            {/* Left Cup Icon & Copy */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5 max-w-2xl">
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0 shadow-inner">
                <Coffee className="w-9 h-9 text-[#F2ECE4]" />
              </div>

              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white mb-2 leading-tight">
                  Let's Enjoy Coffee Together
                </h2>
                <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                  Visit our store or order online today! Freshly roasted coffee delivered straight to your door.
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
