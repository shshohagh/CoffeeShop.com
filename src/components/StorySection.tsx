import React, { useState } from 'react';
import { ArrowRight, Sparkles, X, Heart, Clock, Compass } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../lib/images';

export const StorySection: React.FC = () => {
  const { openTableBooking } = useCart();
  const [showStoryModal, setShowStoryModal] = useState(false);

  return (
    <section id="about" className="py-20 lg:py-28 overflow-hidden bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Arched/Circular Photo Visual */}
          <div className="lg:col-span-6 relative flex justify-center">
            {/* Soft decorative background shape */}
            <div className="absolute -inset-4 bg-[#EADCCB]/40 rounded-full blur-2xl -z-10" />

            <div className="relative group max-w-md w-full">
              {/* Arched image container */}
              <div className="w-full aspect-square rounded-[3rem] sm:rounded-full overflow-hidden border-4 border-[#F0E4D7] shadow-xl relative bg-[#E8DDD0]">
                <img
                  src={IMAGES.cozyCafeInterior}
                  alt="Cozy CoffeeShop interior with warm lighting and wooden furniture"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
              </div>

              {/* Floating Leaf / Roast Badge Accent */}
              <div className="absolute -bottom-4 -right-2 sm:right-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-lg border border-[#EBE1D5] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#4A2E1F] text-[#F5EFE6] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#E0A96D]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#2C1810]">Est. 2018</div>
                  <div className="text-[11px] text-[#7A6B63]">Craft Coffee Roastery</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Text Column */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFE8DF] border border-[#DFD3C3] text-xs font-semibold text-[#6B4B35] tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
              <span>Our Story</span>
            </div>

            {/* Headline */}
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] leading-tight tracking-tight mb-6" style={{ textWrap: 'balance' }}>
              More Than Coffee
              <br />
              A Better Experience
            </h2>

            {/* Copy */}
            <p className="text-base sm:text-lg text-[#6B5E57] mb-8 leading-relaxed max-w-xl">
              At CoffeeShop.com, we believe great coffee brings people together. Our cozy space and premium brews are made for you. From ethically sourced green beans to state-of-the-art roasting, every cup is crafted with devotion.
            </p>

            {/* Learn More Action Button */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setShowStoryModal(true)}
                className="inline-flex items-center gap-2.5 bg-[#4A2E1F] hover:bg-[#382115] text-white font-semibold px-7 py-3.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[0px]"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={openTableBooking}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A2E1F] hover:text-[#B86B35] px-4 py-2 transition-colors"
              >
                <span>Reserve a Table</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Learn More Interactive Modal */}
      {showStoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#FAF7F2] rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-[#E2D5C5] shadow-2xl relative overflow-hidden">
            <button
              onClick={() => setShowStoryModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-[#EFE8DF] hover:bg-[#E2D5C5] text-[#2C1810] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFE8DF] text-xs font-semibold text-[#6B4B35] mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#B86B35]" />
              <span>Our Philosophy & Craft</span>
            </div>

            <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#2C1810] mb-4">
              Crafted with Intention, Poured with Love
            </h3>

            <div className="space-y-4 text-sm sm:text-base text-[#6B5E57] leading-relaxed mb-6">
              <p>
                Started in 2018 as a humble pop-up espresso bar, CoffeeShop.com grew out of a simple conviction: coffee isn’t just a morning routine—it’s a sanctuary of focus, friendship, and comforting warmth.
              </p>
              <p>
                We collaborate directly with smallholder coffee farmers across Ethiopia, Colombia, and Guatemala to source certified organic, shade-grown arabica. Our master roasters profile every batch carefully, highlighting notes of sweet caramel, toasted hazelnut, and dark stone fruits.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6 p-4 rounded-2xl bg-[#F0E6D8] border border-[#E0D2C0]">
              <div className="text-center">
                <Heart className="w-5 h-5 text-[#B86B35] mx-auto mb-1" />
                <div className="font-bold text-xs sm:text-sm text-[#2C1810]">Fair Trade</div>
                <div className="text-[11px] text-[#7A6B63]">100% Direct Sourced</div>
              </div>
              <div className="text-center">
                <Clock className="w-5 h-5 text-[#B86B35] mx-auto mb-1" />
                <div className="font-bold text-xs sm:text-sm text-[#2C1810]">Small Batch</div>
                <div className="text-[11px] text-[#7A6B63]">Roasted Every 48h</div>
              </div>
              <div className="text-center">
                <Compass className="w-5 h-5 text-[#B86B35] mx-auto mb-1" />
                <div className="font-bold text-xs sm:text-sm text-[#2C1810]">Cozy Spaces</div>
                <div className="text-[11px] text-[#7A6B63]">Fast Wi-Fi & Lounge</div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowStoryModal(false)}
                className="px-5 py-2.5 rounded-full border border-[#D9C8B5] text-sm font-semibold text-[#4A2E1F] hover:bg-[#F2EAE1]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowStoryModal(false);
                  openTableBooking();
                }}
                className="px-6 py-2.5 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold shadow-sm"
              >
                Visit Our Café
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
