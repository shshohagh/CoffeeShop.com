import React from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { CAFE_MILESTONES, ROAST_ORIGINS, TEAM_MEMBERS } from '../data/siteContent';
import { useCart } from '../context/CartContext';
import { useRouter } from '../context/RouterContext';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../lib/images';

export const AboutPage: React.FC = () => {
  const { openTableBooking } = useCart();
  const { navigate } = useRouter();

  return (
    <div className="bg-[#FAF7F2]">
      {/* Hero Split */}
      <section className="border-b border-[#EAE0D3] bg-[#F5EFE6]/70 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-3">
                About Us · Est. 2018 · New York
              </p>
              <h1
                className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#2C1810] leading-[1.08] tracking-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                Small-Batch Craft, Warm Neighborhood Hospitality
              </h1>
              <p className="text-base sm:text-lg text-[#6B5E57] leading-relaxed mb-8">
                Started in 2018 as a two-group weekend espresso bar, CoffeeShop.com now roasts ethically sourced arabica twice a week and pours daily for neighbors, readers, and travelers at 123 Coffee Street.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openTableBooking}
                  className="inline-flex items-center gap-2 bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold px-6 py-3 rounded-full transition-colors whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Reserve a Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('menu')}
                  className="inline-flex items-center gap-2 bg-white hover:bg-[#F5EFE6] text-[#2C1810] border border-[#D9C8B5] text-sm font-semibold px-6 py-3 rounded-full transition-colors whitespace-nowrap"
                >
                  <span>Explore Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-[#E5D8C7] shadow-lg h-72 sm:h-96 lg:h-full">
                <ResilientImage
                  src={IMAGES.cafeExteriorPatio}
                  alt="CoffeeShop corner cafe exterior patio at golden hour"
                  fallbackLabel="123 Coffee Street"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="py-10 border-b border-[#EAE0D3] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="font-display font-extrabold text-3xl text-[#2C1810] tabular-nums">48h</div>
              <p className="text-xs sm:text-sm text-[#6B5E57] mt-1">Roast-to-bar cycle every week</p>
            </div>
            <div>
              <div className="font-display font-extrabold text-3xl text-[#2C1810] tabular-nums">100%</div>
              <p className="text-xs sm:text-sm text-[#6B5E57] mt-1">Direct-trade shade-grown arabica</p>
            </div>
            <div>
              <div className="font-display font-extrabold text-3xl text-[#2C1810] tabular-nums">4</div>
              <p className="text-xs sm:text-sm text-[#6B5E57] mt-1">Partner growing regions year-round</p>
            </div>
            <div>
              <div className="font-display font-extrabold text-3xl text-[#2C1810] tabular-nums">6:30 AM</div>
              <p className="text-xs sm:text-sm text-[#6B5E57] mt-1">Fresh laminated bakery bake time</p>
            </div>
          </div>
        </div>
      </section>

      {/* In-House Roastery & Origins */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-[#E5D8C7] shadow-lg aspect-4/3">
                <ResilientImage
                  src={IMAGES.coffeeRoasterDrum}
                  alt="Freshly roasted coffee beans cascading from cast iron drum roaster"
                  fallbackLabel="In-House Roastery"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-2">
                  Sourcing & Roasting
                </p>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2C1810] tracking-tight mb-4">
                  Roasted Twice Weekly on Cast Iron
                </h2>
                <p className="text-base text-[#6B5E57] leading-relaxed">
                  We partner directly with smallholder cooperatives rather than anonymous commodity brokers. Every Tuesday and Friday our 12 kg drum roaster runs custom temperature profiles tailored to each harvest’s density and altitude.
                </p>
              </div>

              <div className="overflow-x-auto border-t border-[#E6DACB]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E6DACB] text-xs text-[#7A6B63]">
                      <th className="py-3 pr-4 font-semibold">Origin</th>
                      <th className="py-3 pr-4 font-semibold">Elevation</th>
                      <th className="py-3 font-semibold">Tasting Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROAST_ORIGINS.map((origin) => (
                      <tr key={origin.region} className="border-b border-[#EFE8DF]">
                        <td className="py-3 pr-4 font-semibold text-[#2C1810] whitespace-nowrap">
                          {origin.region}
                        </td>
                        <td className="py-3 pr-4 text-[#6B5E57] tabular-nums whitespace-nowrap">
                          {origin.altitude}
                        </td>
                        <td className="py-3 text-[#6B5E57]">{origin.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones Timeline */}
      <section className="py-16 lg:py-20 bg-[#F8F3EC] border-y border-[#EAE0D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-2">
              Our Timeline
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2C1810] tracking-tight">
              From Pop-Up Cart to Corner Roastery
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {CAFE_MILESTONES.map((step) => (
              <div key={step.year} className="pt-5 border-t border-[#D6C6B3]">
                <div className="font-display font-extrabold text-2xl text-[#B86B35] tabular-nums mb-2">
                  {step.year}
                </div>
                <h3 className="font-display font-bold text-lg text-[#2C1810] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[#6B5E57] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-2">
                People Behind the Bar
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2C1810] tracking-tight">
                Meet the Craft Team
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A2E1F] hover:text-[#B86B35] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Say hello or ask about careers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TEAM_MEMBERS.map((member) => (
              <article key={member.name} className="bg-white rounded-2xl overflow-hidden border border-[#EAE0D3]">
                <div className="aspect-4/3 overflow-hidden bg-[#F2EAE0]">
                  <ResilientImage
                    src={member.image}
                    alt={`${member.name}, ${member.role}`}
                    fallbackLabel={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display font-bold text-lg text-[#2C1810]">{member.name}</h3>
                  <p className="text-xs font-medium text-[#B86B35] mt-0.5 mb-3">{member.role}</p>
                  <p className="text-sm text-[#6B5E57] leading-relaxed">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
