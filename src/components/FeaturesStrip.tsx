import React from 'react';
import { Award, Coffee, Bike, Smile } from 'lucide-react';

interface FeatureItem {
  title: string;
  subtitle: string;
  icon: React.ElementType;
}

const features: FeatureItem[] = [
  {
    title: 'Premium Quality',
    subtitle: 'Single-origin highland beans',
    icon: Award,
  },
  {
    title: 'Freshly Brewed',
    subtitle: 'Roasted & prepared to order',
    icon: Coffee,
  },
  {
    title: 'Fast Delivery',
    subtitle: 'Hot & insulated under 30 mins',
    icon: Bike,
  },
  {
    title: '100% Satisfaction',
    subtitle: 'Love every sip or free remake',
    icon: Smile,
  },
];

export const FeaturesStrip: React.FC = () => {
  return (
    <section className="py-12 border-y border-[#ECE2D5] bg-[#F5EFE6]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center p-4 rounded-xl hover:bg-white/60 transition-all duration-200 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#EBE0D3] text-[#4A2E1F] flex items-center justify-center mb-3 shadow-xs group-hover:scale-110 group-hover:bg-[#4A2E1F] group-hover:text-white transition-all duration-200">
                  <Icon className="w-7 h-7" />
                </div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#2C1810] mb-0.5">
                  {feature.title}
                </h2>
                <p className="text-xs text-[#7A6B63] leading-snug">
                  {feature.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
