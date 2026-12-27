import React from 'react';
import { Coffee, Phone, Mail, MapPin, Facebook, Instagram, Globe, Twitter, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useRouter } from '../context/RouterContext';

export const Footer: React.FC = () => {
  const { openTableBooking, openOrderTracker } = useCart();
  const { navigate } = useRouter();

  return (
    <footer className="bg-[#FAF7F2] border-t border-[#EAE0D3] pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 4-Column Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 sm:gap-8 pb-12 border-b border-[#ECE2D5]">
          {/* Col 1: Brand */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 text-[#2C1810] font-display font-bold text-xl tracking-tight mb-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#4A2E1F] flex items-center justify-center text-white shadow-xs">
                <Coffee className="w-5 h-5 text-[#F5EFE6]" />
              </div>
              <span className="text-xl">
                CoffeeShop<span className="text-[#B86B35]">.com</span>
              </span>
            </button>
            <p className="text-sm font-medium text-[#7A6B63] italic mb-4">
              Good Coffee. Good Mood.
            </p>
            <p className="text-xs text-[#8A7B72] max-w-sm leading-relaxed">
              Serving handcrafted artisanal espresso drinks, single-origin pour-overs, and fresh oven-baked pastries since 2018.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-sm text-[#2C1810] uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6B5E57]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('menu')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('gallery')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('blog')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Blog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('checkout')}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Checkout
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openTableBooking}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Book a Table
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openOrderTracker()}
                  className="hover:text-[#4A2E1F] transition-colors text-left"
                >
                  · Track Order
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact Us */}
          <div className="lg:col-span-3">
            <h3 className="font-display font-bold text-sm text-[#2C1810] uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#6B5E57]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B86B35] shrink-0" />
                <a href="tel:+15551234567" className="hover:text-[#4A2E1F] transition-colors">
                  +1 (555) 123-4567
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B86B35] shrink-0" />
                <a href="mailto:hello@coffeeshop.com" className="hover:text-[#4A2E1F] transition-colors">
                  hello@coffeeshop.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B86B35] shrink-0 mt-0.5" />
                <span>123 Coffee Street, New York, NY 10001</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Follow Us */}
          <div className="lg:col-span-3">
            <h3 className="font-display font-bold text-sm text-[#2C1810] uppercase tracking-wider mb-4">
              Follow Us
            </h3>
            <p className="text-xs text-[#7A6B63] mb-4">
              Tag @CoffeeShop on your daily sips to be featured in our community story.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on Facebook"
                className="w-9 h-9 rounded-full bg-[#EFE8DF] hover:bg-[#4A2E1F] text-[#4A2E1F] hover:text-white flex items-center justify-center transition-all duration-200 shadow-2xs hover:scale-105"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on Instagram"
                className="w-9 h-9 rounded-full bg-[#EFE8DF] hover:bg-[#4A2E1F] text-[#4A2E1F] hover:text-white flex items-center justify-center transition-all duration-200 shadow-2xs hover:scale-105"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://dribbble.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow our Design Showcase"
                className="w-9 h-9 rounded-full bg-[#EFE8DF] hover:bg-[#4A2E1F] text-[#4A2E1F] hover:text-white flex items-center justify-center transition-all duration-200 shadow-2xs hover:scale-105"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on X Twitter"
                className="w-9 h-9 rounded-full bg-[#EFE8DF] hover:bg-[#4A2E1F] text-[#4A2E1F] hover:text-white flex items-center justify-center transition-all duration-200 shadow-2xs hover:scale-105"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8A7970] gap-3">
          <p>© 2026 CoffeeShop.com. All Rights Reserved.</p>
          <div className="flex items-center gap-1.5">
            <span>Designed with</span>
            <Heart className="w-3.5 h-3.5 fill-[#B86B35] text-[#B86B35]" />
            <span>for Coffee Lovers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
