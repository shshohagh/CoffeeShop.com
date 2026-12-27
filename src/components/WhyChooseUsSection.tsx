import React from 'react';
import { Sparkles, Award, Coffee, HeartHandshake } from 'lucide-react';
import { IMAGES } from '../lib/images';

interface ReasonItem {
  title: string;
  desc: string;
  icon: React.ElementType;
}

const reasons: ReasonItem[] = [
  {
    title: 'Fresh Beans Always',
    desc: 'Ethically harvested 100% Arabica, roasted every 48 hours for peaked aromatics.',
    icon: Sparkles,
  },
  {
    title: 'Best Taste Guaranteed',
    desc: 'Crafted with precision extraction formulas calibrated daily by Q-graders.',
    icon: Award,
  },
  {
    title: 'Cozy Atmosphere',
    desc: 'Natural oak wood, warm ambient lighting, ambient jazz, and high-speed fiber Wi-Fi.',
    icon: Coffee,
  },
  {
    title: 'Friendly Service',
    desc: 'Passionate neighborhood baristas who remember your favorite brew and name.',
    icon: HeartHandshake,
  },
];

export const WhyChooseUsSection: React.FC = () => {
  return (
    <section id="why-us" className="py-20 lg:py-28 bg-[#FAF7F2] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Reasons */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAE0D3] border border-[#D9C8B5] text-xs font-semibold text-[#6B4B35] tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
              <span>Why Choose Us</span>
            </div>

            {/* Headline */}
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] tracking-tight mb-8" style={{ textWrap: 'balance' }}>
              Why Choose CoffeeShop?
            </h2>

            {/* 4 Feature Items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 w-full">
              {reasons.map((reason, idx) => {
                const Icon = reason.icon;
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-[#F5EFE6] border border-[#E9DFD3] hover:border-[#D5C2AF] hover:bg-white transition-all duration-200 shadow-xs flex flex-col justify-start group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#4A2E1F] text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-200">
                      <Icon className="w-5 h-5 text-[#F5EFE6]" />
                    </div>
                    <h3 className="font-display font-bold text-base text-[#2C1810] mb-1">
                      {reason.title}
                    </h3>
                    <p className="text-xs text-[#7A6B63] leading-relaxed">
                      {reason.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Jute Burlap Sack Coffee Beans Photo */}
          <div className="lg:col-span-6 relative flex justify-center">
            <div className="relative w-full max-w-lg lg:max-w-none">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F0E4D7] bg-[#E8DDD0]">
                <img
                  src={IMAGES.burlapSackRoastedBeans}
                  alt="Burlap sack overflowing with fresh roasted coffee beans and leaves"
                  className="w-full h-[360px] sm:h-[440px] object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>

              {/* Floating micro trust card */}
              <div className="absolute -bottom-5 left-6 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl border border-[#E8DCCF]">
                <div className="text-xs font-bold text-[#2C1810]">100% Organic Arabica</div>
                <div className="text-[11px] text-[#7A6B63]">Directly Traded · Rainforest Alliance</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
