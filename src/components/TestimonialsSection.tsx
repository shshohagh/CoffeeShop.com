import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { INITIAL_TESTIMONIALS } from '../services/apiClient';
import { Testimonial } from '../types';

export const TestimonialsSection: React.FC = () => {
  const [testimonials] = useState<Testimonial[]>(INITIAL_TESTIMONIALS);
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="py-20 lg:py-24 bg-[#F8F3EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAE0D3] border border-[#D9C8B5] text-xs font-semibold text-[#6B4B35] tracking-wide mb-4">
            <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
            <span>Testimonials</span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] tracking-tight">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B5E57] max-w-md">
            Over 10,000 satisfied coffee lovers served in our neighborhood cafes every month.
          </p>
        </div>

        {/* 3 Review Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-10">
          {testimonials.map((item, idx) => (
            <div
              key={item.id}
              className={`p-6 sm:p-7 rounded-2xl bg-white border border-[#E9DFD3] shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between relative ${
                idx === activeIndex ? 'ring-2 ring-[#B86B35]/40' : ''
              }`}
            >
              {/* Quote Mark */}
              <div>
                <div className="text-[#C87D43] mb-4 flex items-center justify-between">
                  <div className="font-serif text-4xl leading-none font-bold select-none text-[#C87D43]">
                    ““
                  </div>
                  <Quote className="w-5 h-5 text-[#E3D4C4]" />
                </div>

                <p className="text-sm sm:text-base text-[#4A3E39] italic leading-relaxed mb-6">
                  "{item.quote}"
                </p>
              </div>

              {/* Author & Stars */}
              <div className="pt-4 border-t border-[#F2ECE4] flex items-center gap-3.5">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#EADCCF]"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div className="flex-1">
                  <h3 className="font-display font-bold text-sm text-[#2C1810]">
                    {item.name}
                  </h3>
                  <div className="text-xs text-[#8A7970] mb-1">
                    {item.role}
                  </div>
                  {/* Star Rating */}
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel Navigation: Arrow Buttons & Dots */}
        <div className="flex items-center justify-center gap-6">
          <button
            onClick={handlePrev}
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-full bg-white hover:bg-[#F2ECE4] border border-[#D9C8B5] text-[#2C1810] flex items-center justify-center transition-all duration-200 shadow-xs hover:shadow"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Dots */}
          <div className="flex items-center gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`transition-all duration-200 rounded-full ${
                  i === activeIndex
                    ? 'w-7 h-2.5 bg-[#4A2E1F]'
                    : 'w-2.5 h-2.5 bg-[#D4C3B2] hover:bg-[#B5A18E]'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-full bg-white hover:bg-[#F2ECE4] border border-[#D9C8B5] text-[#2C1810] flex items-center justify-center transition-all duration-200 shadow-xs hover:shadow"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </section>
  );
};
