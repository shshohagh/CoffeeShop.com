import React from 'react';
import { ArrowRight, Coffee, Award, Users } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../lib/images';

export const AboutSection: React.FC = () => {
  const { openTableBooking } = useCart();

  return (
    <section className="py-20 lg:py-28 bg-[#FAF7F2] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Arched Photo Visual */}
          <div className="lg:col-span-6 relative flex justify-center">
            <div className="relative group max-w-md w-full">
              <div className="w-full aspect-square rounded-[3rem] sm:rounded-full overflow-hidden border-4 border-[#F0E4D7] shadow-xl relative bg-[#E8DDD0]">
                <img
                  src={IMAGES.cozyCafeInterior}
                  alt="Coffee lovers enjoying handcrafted coffee in our café"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-50" />
              </div>

              {/* Floating feature badge */}
              <div className="absolute -bottom-4 -left-2 sm:left-4 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl shadow-lg border border-[#EBE1D5] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1B3B2B] text-white flex items-center justify-center">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#2C1810]">Community Hub</div>
                  <div className="text-[11px] text-[#7A6B63]">Open Daily 7:00 AM – 9:00 PM</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Text Column */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAE0D3] border border-[#D9C8B5] text-xs font-semibold text-[#6B4B35] tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
              <span>About Us</span>
            </div>

            {/* Headline */}
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] tracking-tight mb-6" style={{ textWrap: 'balance' }}>
              A Place for
              <br />
              Coffee Lovers
            </h2>

            {/* Copy */}
            <p className="text-base sm:text-lg text-[#6B5E57] mb-8 leading-relaxed max-w-xl">
              At CoffeeShop.com, we're passionate about coffee and creating memorable experiences for our community. Whether you're here to catch up with friends, finish your creative writing, or simply indulge in an afternoon cortado, you are always at home.
            </p>

            {/* Trust Points */}
            <div className="grid grid-cols-2 gap-4 mb-8 w-full max-w-md">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#2C1810]">
                <Award className="w-4 h-4 text-[#B86B35]" />
                <span>Award-winning Baristas</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#2C1810]">
                <Users className="w-4 h-4 text-[#B86B35]" />
                <span>Pet & Laptop Friendly</span>
              </div>
            </div>

            {/* Learn More Button */}
            <button
              onClick={openTableBooking}
              className="inline-flex items-center gap-2.5 bg-[#4A2E1F] hover:bg-[#382115] text-white font-semibold px-7 py-3.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[0px]"
            >
              <span>Learn More</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
