import React from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../lib/images';

export const HeroSection: React.FC = () => {
  const { openCart, openVideoModal } = useCart();

  return (
    <section id="home" className="relative overflow-hidden pt-8 pb-16 lg:py-20">
      {/* Subtle organic background glow */}
      <div className="absolute top-10 right-1/4 w-96 h-96 bg-[#E8DAC8]/40 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-6 flex flex-col items-start text-left z-10">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFE8DF] border border-[#DFD3C3] text-xs font-semibold text-[#6B4B35] tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
              <span>Premium Coffee Experience</span>
            </div>

            {/* Display Headline */}
            <h1 className="font-display font-extrabold text-5xl sm:text-6xl xl:text-7xl text-[#2C1810] leading-[1.1] tracking-tight mb-6" style={{ textWrap: 'balance' }}>
              Good Coffee
              <br />
              Good Mood
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[#6B5E57] max-w-lg mb-8 leading-relaxed">
              Discover the perfect blend of taste, quality and comfort at CoffeeShop.com.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <button
                onClick={openCart}
                className="inline-flex items-center justify-center gap-2.5 bg-[#4A2E1F] hover:bg-[#382115] text-white font-semibold px-7 py-3.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[0px]"
              >
                <span>Order Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={openVideoModal}
                className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-[#F7F2EB] text-[#2C1810] border border-[#D9C8B5] font-semibold px-6 py-3.5 rounded-full transition-all duration-200 shadow-sm hover:shadow"
              >
                <div className="w-6 h-6 rounded-full bg-[#4A2E1F] text-white flex items-center justify-center text-xs pl-0.5">
                  <Play className="w-3 h-3 fill-current" />
                </div>
                <span>Watch Video</span>
              </button>
            </div>
          </div>

          {/* Right Visual Image */}
          <div className="lg:col-span-6 relative flex justify-center items-center">
            <div className="relative w-full max-w-lg lg:max-w-none">
              {/* Circular backdrop halo */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#D6C4B0]/40 to-[#EAE0D5]/20 rounded-3xl transform rotate-1 scale-95 -z-10" />

              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[#E7DDD0] bg-[#FAF7F2]">
                <img
                  src={IMAGES.heroCappuccinoLatteArt}
                  alt="Artisanal cup of cappuccino with delicate latte art on saucer with roasted coffee beans"
                  className="w-full h-[380px] sm:h-[460px] object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                  loading="eager"
                />

                {/* Subtle bottom gradient tint */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 via-black/10 to-transparent flex items-end p-6">
                  <div className="flex items-center justify-between w-full text-white text-xs">
                    <span className="font-medium tracking-wide">Signature Roast · 100% Arabica</span>
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full font-semibold">Fresh Daily</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
