import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Store,
  MapPin,
  CreditCard,
  Smartphone,
  Banknote,
  Lock,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Tag,
  LogIn,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useRouter } from '../context/RouterContext';
import { useFirebase } from '../context/FirebaseContext';
import { coffeeApi } from '../services/apiClient';
import { Order } from '../types';
import { ResilientImage } from '../components/ResilientImage';

const FREE_DELIVERY_THRESHOLD = 25;
const TAX_RATE = 0.08875;

const PROMO_CODES: Record<string, { label: string; type: 'percent' | 'freeship'; value: number }> = {
  COFFEE10: { label: '10% off your order', type: 'percent', value: 0.1 },
  MORNING15: { label: '15% off morning brew', type: 'percent', value: 0.15 },
  FREESHIP: { label: 'Free local delivery', type: 'freeship', value: 0 },
};

export const CheckoutPage: React.FC = () => {
  const {
    items,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    activeOrder,
    setActiveOrder,
    openOrderTracker,
  } = useCart();
  const { navigate } = useRouter();
  const { user, authLoading, signInWithGoogle } = useFirebase();

  // Fulfillment & Contact
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [instructions, setInstructions] = useState('');

  // Promo & Tip
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [tipSelection, setTipSelection] = useState<number | 'custom'>(2);
  const [customTip, setCustomTip] = useState('');

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'cod'>('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Submission state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user?.displayName && !fullName) setFullName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [user?.displayName, user?.email]);

  // Totals math
  const promoDetails = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discount =
    promoDetails?.type === 'percent' ? parseFloat((subtotal * promoDetails.value).toFixed(2)) : 0;
  const discountedSubtotal = Math.max(0, parseFloat((subtotal - discount).toFixed(2)));
  const qualifiesFreeDelivery =
    deliveryType === 'pickup' ||
    subtotal >= FREE_DELIVERY_THRESHOLD ||
    promoDetails?.type === 'freeship';
  const deliveryFee = deliveryType === 'delivery' ? (qualifiesFreeDelivery ? 0 : 2.5) : 0;
  const tax = parseFloat((discountedSubtotal * TAX_RATE).toFixed(2));
  const tipAmount =
    tipSelection === 'custom'
      ? Math.max(0, parseFloat(customTip || '0') || 0)
      : tipSelection;
  const total = parseFloat((discountedSubtotal + tax + deliveryFee + tipAmount).toFixed(2));
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 10);
    let formatted = raw;
    if (raw.length > 6) {
      formatted = `(${raw.slice(0, 3)}) ${raw.slice(3, 6)}-${raw.slice(6)}`;
    } else if (raw.length > 3) {
      formatted = `(${raw.slice(0, 3)}) ${raw.slice(3)}`;
    }
    setPhone(formatted);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(grouped);
    if (errors.cardNumber) setErrors((prev) => ({ ...prev, cardNumber: '' }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setExpiry(formatted);
    if (errors.expiry) setErrors((prev) => ({ ...prev, expiry: '' }));
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError('Enter a promo code to apply.');
      return;
    }
    if (!PROMO_CODES[code]) {
      setPromoError('Code not recognized. Try COFFEE10 or FREESHIP.');
      return;
    }
    setAppliedPromo(code);
    setPromoError('');
    setPromoInput('');
  };

  const clearError = (field: string) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (phone.replace(/\D/g, '').length !== 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (deliveryType === 'delivery' && address.trim().length < 5) {
      nextErrors.address = 'Please enter your street address for delivery.';
    }
    if (paymentMethod === 'card') {
      const cardDigits = cardNumber.replace(/\D/g, '');
      if (cardDigits.length < 15 || cardDigits.length > 16) {
        nextErrors.cardNumber = 'Enter a valid 15 or 16-digit card number.';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        nextErrors.expiry = 'Use MM/YY format.';
      }
      if (cvv.replace(/\D/g, '').length < 3) {
        nextErrors.cvv = 'Enter 3–4 digits.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (items.length === 0) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const combinedAddress =
        deliveryType === 'delivery'
          ? `${address.trim()}${apartment.trim() ? `, ${apartment.trim()}` : ''}`
          : undefined;

      // Never persist card number, expiry, or CVV in the order record.
      const order = await coffeeApi.placeOrder({
        items,
        customer: {
          fullName: fullName.trim(),
          phoneNumber: phone,
          email: email.trim() || undefined,
          deliveryType,
          deliveryAddress: combinedAddress,
          instructions: instructions.trim() || undefined,
          paymentMethod,
        },
        subtotal,
        discount: discount > 0 ? discount : undefined,
        promoCode: appliedPromo || undefined,
        tax,
        deliveryFee,
        tip: parseFloat(tipAmount.toFixed(2)),
        total,
      });

      setConfirmedOrder(order);
      setActiveOrder(order);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError('Unable to place your order right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirmation view
  if (confirmedOrder) {
    return (
      <div className="bg-[#FAF7F2] py-16 lg:py-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E6DACB] shadow-sm text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <p className="text-xs font-semibold text-[#6B4B35] mb-2">
              Order Confirmed · <span className="font-mono">{confirmedOrder.orderNumber}</span>
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2C1810] mb-3">
              Thank You, {confirmedOrder.customer.fullName.split(' ')[0]}
            </h1>
            <p className="text-sm sm:text-base text-[#6B5E57] max-w-md mx-auto leading-relaxed mb-8">
              Our baristas have received your ticket and started preparing your order.
            </p>

            {/* Summary Box */}
            <div className="text-left rounded-2xl bg-[#FAF7F2] border border-[#EAE0D3] p-6 space-y-4 mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#EAE0D3] text-sm">
                <div>
                  <div className="text-xs text-[#7A6B63]">Fulfillment</div>
                  <div className="font-semibold text-[#2C1810] capitalize mt-0.5">
                    {confirmedOrder.customer.deliveryType === 'delivery'
                      ? 'Home Delivery'
                      : 'Café Express Pickup'}
                  </div>
                  {confirmedOrder.customer.deliveryAddress ? (
                    <div className="text-xs text-[#6B5E57] mt-0.5">
                      {confirmedOrder.customer.deliveryAddress}
                    </div>
                  ) : (
                    <div className="text-xs text-[#6B5E57] mt-0.5">
                      123 Coffee Street, New York
                    </div>
                  )}
                </div>
                <div className="sm:text-right">
                  <div className="text-xs text-[#7A6B63]">Estimated Time</div>
                  <div className="font-semibold text-emerald-700 inline-flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-4 h-4" />
                    <span>
                      {confirmedOrder.customer.deliveryType === 'delivery'
                        ? '20–30 minutes'
                        : '10–15 minutes'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {confirmedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-4">
                    <span className="text-[#4A3E39]">
                      <strong className="text-[#2C1810] tabular-nums">{item.quantity}×</strong>{' '}
                      {item.menuItem.name}{' '}
                      <span className="text-xs text-[#7A6B63]">
                        ({item.options.size}, {item.options.milk})
                      </span>
                    </span>
                    <span className="font-semibold text-[#2C1810] tabular-nums shrink-0">
                      ${item.totalPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#EAE0D3] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#6B5E57]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${confirmedOrder.subtotal.toFixed(2)}</span>
                </div>
                {confirmedOrder.discount ? (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo ({confirmedOrder.promoCode})</span>
                    <span className="tabular-nums">−${confirmedOrder.discount.toFixed(2)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-[#6B5E57]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {confirmedOrder.deliveryFee === 0
                      ? 'Free'
                      : `$${confirmedOrder.deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-[#6B5E57]">
                  <span>Tax</span>
                  <span className="tabular-nums">${confirmedOrder.tax.toFixed(2)}</span>
                </div>
                {confirmedOrder.tip > 0 && (
                  <div className="flex justify-between text-[#6B5E57]">
                    <span>Barista Tip</span>
                    <span className="tabular-nums">${confirmedOrder.tip.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base text-[#2C1810] pt-2 border-t border-[#E2D5C5]">
                  <span>Total</span>
                  <span className="tabular-nums">${confirmedOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openOrderTracker(confirmedOrder)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#1B3B2B] hover:bg-[#142D21] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Track Live Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('menu')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#EFE8DF] hover:bg-[#E2D5C5] text-[#2C1810] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Browse Menu
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart view
  if (items.length === 0) {
    return (
      <div className="bg-[#FAF7F2] py-20 lg:py-28">
        <div className="max-w-lg mx-auto px-4 sm:px-6 text-center">
          <div className="bg-white rounded-3xl p-10 border border-[#E6DACB] shadow-sm space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#F2EAE0] text-[#4A2E1F] flex items-center justify-center mx-auto">
              <Store className="w-8 h-8" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#2C1810] mb-2">
                Your Bag Is Empty
              </h1>
              <p className="text-sm text-[#6B5E57] leading-relaxed">
                Add freshly brewed espresso, iced specials, pastries, or whole beans from our menu before checking out.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('menu')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Browse Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {activeOrder && (
                <button
                  type="button"
                  onClick={() => openOrderTracker(activeOrder)}
                  className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#D9C8B5] bg-white hover:bg-[#F5EFE6] text-[#1B3B2B] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Track {activeOrder.orderNumber}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2]">
      {/* Page Title Bar */}
      <section className="border-b border-[#EAE0D3] bg-[#F5EFE6]/70 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E524D] hover:text-[#2C1810] mb-3 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Menu</span>
          </button>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2C1810] tracking-tight">
              Checkout
            </h1>
            <p className="text-xs text-[#6B5E57] inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#1B3B2B]" />
              <span>Demo checkout · Card details are never stored</span>
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-Column Checkout Layout */}
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Form Column */}
            <form
              id="page-checkout-form"
              onSubmit={handlePlaceOrder}
              noValidate
              className="lg:col-span-7 space-y-8"
            >
              {/* Account Cloud Sync Banner */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E6DACB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#2C1810]">
                          Synced to Your Account
                        </div>
                        <div className="text-xs text-[#6B5E57] truncate">
                          Order &amp; delivery tracking will save under {user.email}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="text-xs font-bold text-[#2C1810]">
                        Save Order Across Devices
                      </div>
                      <p className="text-xs text-[#6B5E57] mt-0.5">
                        Sign in with Google to save your order history &amp; live tracking to the cloud, or continue as a guest.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      disabled={authLoading}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-[#D9C8B5] bg-[#FAF7F2] hover:bg-[#EFE8DF] text-[#2C1810] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <LogIn className="w-3.5 h-3.5 text-[#B86B35]" />
                      <span>{authLoading ? 'Signing in...' : 'Sign In with Google'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Step 1: Fulfillment */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6DACB]">
                <h2 className="font-display font-bold text-xl text-[#2C1810] mb-5">
                  01. Fulfillment Method
                </h2>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('delivery')}
                    className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl border text-sm font-semibold transition-colors whitespace-nowrap ${
                      deliveryType === 'delivery'
                        ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                        : 'bg-[#FAF7F2] text-[#4A3E39] border-[#DFD2C3] hover:bg-[#F1E9DF]'
                    }`}
                  >
                    <Bike className="w-4 h-4 shrink-0" />
                    <span>Home Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType('pickup')}
                    className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl border text-sm font-semibold transition-colors whitespace-nowrap ${
                      deliveryType === 'pickup'
                        ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                        : 'bg-[#FAF7F2] text-[#4A3E39] border-[#DFD2C3] hover:bg-[#F1E9DF]'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>Café Pickup</span>
                  </button>
                </div>

                {deliveryType === 'delivery' ? (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="co-address"
                        className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                      >
                        Street Address
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#8A7970] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="co-address"
                          type="text"
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            clearError('address');
                          }}
                          placeholder="123 Main Street"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                      </div>
                      {errors.address && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> {errors.address}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="co-apt"
                          className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                        >
                          Apartment / Suite (Optional)
                        </label>
                        <input
                          id="co-apt"
                          type="text"
                          value={apartment}
                          onChange={(e) => setApartment(e.target.value)}
                          placeholder="Apt 4B"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="co-notes"
                          className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                        >
                          Delivery Notes (Optional)
                        </label>
                        <input
                          id="co-notes"
                          type="text"
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          placeholder="Leave at front desk"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#F5EFE6] border border-[#E5D8C7] text-sm text-[#4A3E39] space-y-1">
                    <div className="font-semibold text-[#2C1810]">
                      Express Pickup Counter · 123 Coffee Street, New York
                    </div>
                    <p className="text-xs text-[#6B5E57]">
                      Ready in 10–15 minutes. No delivery fee. Show your order number at the left end of the espresso bar.
                    </p>
                  </div>
                )}
              </div>

              {/* Step 2: Contact Details */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6DACB]">
                <h2 className="font-display font-bold text-xl text-[#2C1810] mb-5">
                  02. Contact Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearError('fullName');
                      }}
                      placeholder="Alex Morgan"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      value={phone}
                      onChange={handlePhoneChange}
                      placeholder="(555) 123-4567"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35] tabular-nums"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="co-email"
                      className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                    >
                      Email for Receipt (Optional)
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError('email');
                      }}
                      placeholder="alex@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 3: Tip & Payment */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6DACB] space-y-6">
                <h2 className="font-display font-bold text-xl text-[#2C1810]">
                  03. Barista Tip & Payment
                </h2>

                {/* Tip Selector */}
                <div>
                  <label className="block text-xs font-semibold text-[#4A3E39] mb-2">
                    Add a Tip for the Baristas
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[0, 1, 2, 3, 5].map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setTipSelection(amount)}
                        className={`py-2 rounded-xl border text-xs font-semibold transition-colors tabular-nums ${
                          tipSelection === amount
                            ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                            : 'bg-[#FAF7F2] text-[#2C1810] border-[#DFD2C3] hover:bg-[#F1E9DF]'
                        }`}
                      >
                        {amount === 0 ? 'None' : `$${amount}`}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTipSelection('custom')}
                      className={`py-2 rounded-xl border text-xs font-semibold transition-colors ${
                        tipSelection === 'custom'
                          ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                          : 'bg-[#FAF7F2] text-[#2C1810] border-[#DFD2C3] hover:bg-[#F1E9DF]'
                      }`}
                    >
                      Custom
                    </button>
                  </div>
                  {tipSelection === 'custom' && (
                    <div className="mt-3 max-w-[160px]">
                      <input
                        type="number"
                        min={0}
                        step="0.50"
                        value={customTip}
                        onChange={(e) => setCustomTip(e.target.value)}
                        placeholder="0.00"
                        aria-label="Custom tip amount in dollars"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                      />
                    </div>
                  )}
                </div>

                {/* Payment Method */}
                <div className="pt-4 border-t border-[#EFE8DF]">
                  <label className="block text-xs font-semibold text-[#4A3E39] mb-2.5">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
                    {[
                      { id: 'card' as const, label: 'Card', icon: CreditCard },
                      { id: 'apple_pay' as const, label: 'Apple Pay', icon: Smartphone },
                      { id: 'cod' as const, label: 'Cash on Delivery', icon: Banknote },
                    ].map((option) => {
                      const Icon = option.icon;
                      const active = paymentMethod === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setPaymentMethod(option.id)}
                          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                              : 'bg-[#FAF7F2] text-[#4A3E39] border-[#DFD2C3] hover:bg-[#F1E9DF]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="space-y-4 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E5D8C7]">
                      <div>
                        <label
                          htmlFor="co-card-name"
                          className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                        >
                          Name on Card (Optional)
                        </label>
                        <input
                          id="co-card-name"
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Alex Morgan"
                          className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="co-card-num"
                          className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                        >
                          Card Number
                        </label>
                        <input
                          id="co-card-num"
                          type="text"
                          inputMode="numeric"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="4242 4242 4242 4242"
                          className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9C8B5] text-sm text-[#2C1810] font-mono tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                        {errors.cardNumber && (
                          <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" /> {errors.cardNumber}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="co-expiry"
                            className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                          >
                            Expiry Date
                          </label>
                          <input
                            id="co-expiry"
                            type="text"
                            inputMode="numeric"
                            value={expiry}
                            onChange={handleExpiryChange}
                            placeholder="MM/YY"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9C8B5] text-sm text-[#2C1810] font-mono tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                          />
                          {errors.expiry && (
                            <p className="text-xs text-red-600 mt-1">{errors.expiry}</p>
                          )}
                        </div>
                        <div>
                          <label
                            htmlFor="co-cvv"
                            className="block text-xs font-semibold text-[#4A3E39] mb-1.5"
                          >
                            Security Code
                          </label>
                          <input
                            id="co-cvv"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={cvv}
                            onChange={(e) => {
                              setCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                              clearError('cvv');
                            }}
                            placeholder="123"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D9C8B5] text-sm text-[#2C1810] font-mono tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                          />
                          {errors.cvv && (
                            <p className="text-xs text-red-600 mt-1">{errors.cvv}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'apple_pay' && (
                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5D8C7] text-sm text-[#5E524D]">
                      Click <strong className="text-[#2C1810]">Place Order</strong> to confirm your express Apple Pay demo order.
                    </div>
                  )}

                  {paymentMethod === 'cod' && (
                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5D8C7] text-sm text-[#5E524D]">
                      Pay <strong className="text-[#2C1810] tabular-nums">${total.toFixed(2)}</strong> in cash or tap-to-pay when your{' '}
                      {deliveryType === 'delivery' ? 'courier arrives.' : 'order is picked up at the counter.'}
                    </div>
                  )}
                </div>

                {submitError && (
                  <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </p>
                )}
              </div>
            </form>

            {/* Right Sticky Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E6DACB] shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-xl text-[#2C1810]">
                    Order Summary
                  </h2>
                  <span className="text-xs text-[#7A6B63] tabular-nums">
                    {items.reduce((sum, i) => sum + i.quantity, 0)} items
                  </span>
                </div>

                {/* Free delivery progress */}
                {deliveryType === 'delivery' && (
                  <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#E5D8C7]">
                    <div className="text-xs font-medium text-[#4A3E39] mb-2">
                      {qualifiesFreeDelivery
                        ? 'You unlocked free local delivery!'
                        : `Add $${amountToFreeDelivery.toFixed(2)} more for free delivery`}
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E3D5C3] overflow-hidden">
                      <div
                        className="h-full bg-[#1B3B2B] rounded-full transition-all duration-300"
                        style={{ width: `${qualifiesFreeDelivery ? 100 : freeDeliveryProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="divide-y divide-[#F2ECE4] max-h-80 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.id} className="py-3.5 first:pt-0 flex items-start gap-3.5">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F2EAE0] shrink-0">
                        <ResilientImage
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          fallbackLabel={item.menuItem.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display font-bold text-sm text-[#2C1810] truncate">
                            {item.menuItem.name}
                          </h3>
                          <span className="text-sm font-semibold text-[#2C1810] tabular-nums shrink-0">
                            ${item.totalPrice.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-[#7A6B63] truncate mt-0.5">
                          {item.options.size} · {item.options.milk}
                          {item.options.extraShot ? ' · Extra shot' : ''}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center gap-2 bg-[#F5EFE6] rounded-lg px-1.5 py-0.5">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.menuItem.name}`}
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 text-[#4A2E1F] hover:text-[#B86B35]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold text-[#2C1810] tabular-nums w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.menuItem.name}`}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 text-[#4A2E1F] hover:text-[#B86B35]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${item.menuItem.name}`}
                            onClick={() => removeFromCart(item.id)}
                            className="p-1 text-[#8A7970] hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="pt-4 border-t border-[#EFE8DF]">
                  {appliedPromo ? (
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Tag className="w-3.5 h-3.5" />
                        <span>
                          {appliedPromo} · {PROMO_CODES[appliedPromo].label}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setAppliedPromo(null)}
                        className="font-semibold underline underline-offset-2 hover:text-emerald-950"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyPromo} className="space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => {
                            setPromoInput(e.target.value);
                            if (promoError) setPromoError('');
                          }}
                          placeholder="Promo code (e.g. COFFEE10)"
                          aria-label="Promo code"
                          className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-xs text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#EFE8DF] hover:bg-[#E2D5C5] text-[#2C1810] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          Apply
                        </button>
                      </div>
                      {promoError && <p className="text-xs text-red-600">{promoError}</p>}
                    </form>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="pt-4 border-t border-[#EFE8DF] space-y-2 text-sm">
                  <div className="flex justify-between text-[#5E524D]">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium">${subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount ({appliedPromo})</span>
                      <span className="tabular-nums font-medium">−${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5E524D]">
                    <span>Delivery Fee</span>
                    <span className="tabular-nums font-medium">
                      {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5E524D]">
                    <span>Estimated Tax</span>
                    <span className="tabular-nums font-medium">${tax.toFixed(2)}</span>
                  </div>
                  {tipAmount > 0 && (
                    <div className="flex justify-between text-[#5E524D]">
                      <span>Barista Tip</span>
                      <span className="tabular-nums font-medium">${tipAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-3 border-t border-[#E2D5C5] text-[#2C1810]">
                    <span className="font-display font-bold text-base">Total</span>
                    <span className="font-display font-extrabold text-2xl tabular-nums">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  form="page-checkout-form"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-full bg-[#4A2E1F] hover:bg-[#382115] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition-colors"
                >
                  {isSubmitting ? (
                    <span>Placing Order...</span>
                  ) : (
                    <>
                      <span>Place Order · ${total.toFixed(2)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
