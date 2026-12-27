import React, { useState } from 'react';
import { Coffee, ArrowRight, Menu as MenuIcon, X, ShoppingBag, LogIn, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useRouter } from '../context/RouterContext';
import { useFirebase } from '../context/FirebaseContext';
import { PageRoute } from '../types';

export const Navbar: React.FC = () => {
  const { openCart, itemCount } = useCart();
  const { currentPage, navigate } = useRouter();
  const { user, authLoading, signInWithGoogle, signOutUser } = useFirebase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { label: string; route: PageRoute }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Menu', route: 'menu' },
    { label: 'About', route: 'about' },
    { label: 'Gallery', route: 'gallery' },
    { label: 'Blog', route: 'blog' },
    { label: 'Contact', route: 'contact' },
  ];

  const handleNav = (route: PageRoute) => {
    navigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EFE8DF] transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-[#2C1810] font-display font-bold text-xl tracking-tight whitespace-nowrap shrink-0 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#4A2E1F] flex items-center justify-center text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Coffee className="w-5 h-5 text-[#F5EFE6]" />
          </div>
          <span className="text-xl">
            CoffeeShop<span className="text-[#B86B35]">.com</span>
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5E524D]" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const isActive = currentPage === link.route;
            return (
              <a
                key={link.route}
                href={link.route === 'home' ? '#/' : `#/${link.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.route);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-[#4A2E1F] after:transition-all after:duration-200 ${
                  isActive
                    ? 'text-[#2C1810] font-semibold after:w-full'
                    : 'hover:text-[#4A2E1F] after:w-0 hover:after:w-full'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Account Sync, Cart & Primary Action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              disabled={authLoading}
              title={`Signed in as ${user.email || user.displayName || 'Customer'} — Click to sign out`}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EFE8DF] hover:bg-[#E4D8CA] text-[#2C1810] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <span className="w-5 h-5 rounded-full bg-[#4A2E1F] text-white text-[10px] font-bold flex items-center justify-center">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </span>
              )}
              <span className="max-w-[90px] truncate">
                {(user.displayName || user.email || 'Account').split(' ')[0]}
              </span>
              <LogOut className="w-3.5 h-3.5 text-[#6B5E57]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={authLoading}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D9C8B5] bg-white hover:bg-[#F5EFE6] text-[#2C1810] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-[#B86B35]" />
              <span>{authLoading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={openCart}
            aria-label="View shopping cart"
            className="relative p-2.5 rounded-full text-[#4A2E1F] hover:bg-[#EFE8DF] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#B86B35] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-px active:translate-y-0 whitespace-nowrap shrink-0"
          >
            <span>Order Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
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
        <div className="md:hidden bg-[#FAF7F2] border-b border-[#EFE8DF] px-6 py-5 shadow-xl">
          <nav className="flex flex-col space-y-2 pb-4" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const isActive = currentPage === link.route;
              return (
                <a
                  key={link.route}
                  href={link.route === 'home' ? '#/' : `#/${link.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.route);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-medium py-2.5 px-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#EFE5D8] text-[#2C1810] font-semibold'
                      : 'text-[#4A2E1F] hover:bg-[#F2EAE1]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
          <div className="pt-3 border-t border-[#EFE8DF] flex flex-col gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOutUser();
                }}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#EFE8DF] text-[#2C1810] text-xs font-semibold"
              >
                <span className="truncate">{user.email || user.displayName}</span>
                <span className="inline-flex items-center gap-1 text-[#4A2E1F] shrink-0">
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signInWithGoogle();
                }}
                className="w-full flex items-center justify-center gap-2 bg-white border border-[#D9C8B5] text-[#2C1810] py-2.5 rounded-xl text-sm font-semibold"
              >
                <LogIn className="w-4 h-4 text-[#B86B35]" />
                <span>Sign In with Google</span>
              </button>
            )}
            <button
              type="button"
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
