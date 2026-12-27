import React, { useState } from 'react';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FAQItem } from '../types';
import { IMAGES } from '../lib/images';

export const FAQSection: React.FC = () => {
  const { openTableBooking } = useCart();
  const [openId, setOpenId] = useState<string>('faq-1');

  const faqItems: FAQItem[] = [
    {
      id: 'faq-1',
      question: 'Do you offer home delivery?',
      answer:
        'Yes! We deliver across the city in under 30 minutes using insulated beverage containers to keep your hot drinks steaming and your cold brews icy cold. You can order directly using the Order Now button.',
    },
    {
      id: 'faq-2',
      question: 'What are your opening hours?',
      answer:
        'Our café is open Monday through Sunday from 7:00 AM to 9:00 PM. On weekends, our fresh bakery breakfast menu is available until 2:00 PM.',
    },
    {
      id: 'faq-3',
      question: 'Do you have vegan options?',
      answer:
        'Absolutely! We offer organic Oatly oat milk, almond milk, and coconut milk at no extra charge on select drinks, alongside dairy-free pastries and vegan sourdough toasts.',
    },
    {
      id: 'faq-4',
      question: 'How can I book a table?',
      answer:
        'You can reserve a table online in seconds using our real-time table booking module, or by giving our team a quick call at +1 (555) 123-4567.',
    },
  ];

  const toggleFAQ = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section className="py-20 lg:py-28 bg-[#F8F3EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAE0D3] border border-[#D9C8B5] text-xs font-semibold text-[#6B4B35] tracking-wide mb-4">
            <span className="w-2 h-2 rounded-full bg-[#B86B35]" />
            <span>FAQ</span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#2C1810] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B5E57] max-w-md">
            Everything you need to know about our beans, brewing, and deliveries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Accordion Items */}
          <div className="lg:col-span-7 space-y-4">
            {faqItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#E8DFD3] shadow-xs overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => toggleFAQ(item.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg text-[#2C1810] hover:text-[#B86B35] transition-colors"
                  >
                    <span>{item.question}</span>
                    <span className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#4A2E1F] flex items-center justify-center shrink-0 border border-[#E8DFD3]">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-[#6B5E57] leading-relaxed border-t border-[#F5EFE6]">
                      <p>{item.answer}</p>
                      {item.id === 'faq-4' && (
                        <button
                          onClick={openTableBooking}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#4A2E1F] hover:text-[#B86B35] underline underline-offset-4"
                        >
                          <span>Reserve your table now</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Latte Art with scattered beans */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-sm lg:max-w-none">
              <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-[#F0E4D7] bg-[#E8DDD0]">
                <img
                  src={IMAGES.heroCappuccinoLatteArt}
                  alt="Ceramic cup of cappuccino latte art on dark slate"
                  className="w-full h-[360px] sm:h-[420px] object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>

              {/* Floating Coffee bean tag */}
              <div className="absolute -bottom-4 right-6 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-[#E8DCCF] text-xs font-semibold text-[#2C1810]">
                ☕ Brewed fresh to order
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
