import React, { useState } from 'react';
import { Coffee, ArrowRight, Menu as MenuIcon, X, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const { openCart, itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Menu', href: '#menu' },
    { label: 'About', href: '#about' },
    { label: 'Gallery', href: '#specials' },
    { label: 'Blog', href: '#why-us' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EFE8DF] transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          className="flex items-center gap-2.5 text-[#2C1810] font-display font-bold text-xl tracking-tight whitespace-nowrap shrink-0 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#4A2E1F] flex items-center justify-center text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Coffee className="w-5 h-5 text-[#F5EFE6]" />
          </div>
          <span className="text-xl">CoffeeShop<span className="text-[#B86B35]">.com</span></span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5E524D]">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="whitespace-nowrap shrink-0 hover:text-[#4A2E1F] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#4A2E1F] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Action & Cart */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={openCart}
            aria-label="View shopping cart"
            className="relative p-2.5 rounded-full text-[#4A2E1F] hover:bg-[#EFE8DF] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#B86B35] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm animate-pulse">
                {itemCount}
              </span>
            )}
          </button>

          <button
            onClick={openCart}
            className="inline-flex items-center gap-2 bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-200 shadow-sm hover:shadow-md hover:translate-y-[-1px] active:translate-y-[0px] whitespace-nowrap shrink-0"
          >
            <span>Order Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 text-[#4A2E1F] hover:bg-[#EFE8DF] rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF7F2] border-b border-[#EFE8DF] px-6 py-5 shadow-xl animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3 pb-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#4A2E1F] font-medium py-2 px-3 rounded-lg hover:bg-[#F2EAE1] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#EFE8DF] flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openCart();
              }}
              className="w-full flex items-center justify-center gap-2 bg-[#4A2E1F] text-white py-3 rounded-xl font-semibold shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order Now ({itemCount} items)</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
