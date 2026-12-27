import React, { useEffect, useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, CheckCircle2, Clock, MapPin, Bike, Store, AlertCircle, LogIn } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useRouter } from '../context/RouterContext';
import { useFirebase } from '../context/FirebaseContext';
import { coffeeApi } from '../services/apiClient';
import { Order } from '../types';

export const CartDrawer: React.FC = () => {
  const { navigate } = useRouter();
  const { user, signInWithGoogle } = useFirebase();
  const {
    isCartOpen,
    closeCart,
    items,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    activeOrder,
    setActiveOrder,
    openOrderTracker,
  } = useCart();

  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [tip, setTip] = useState(2.0);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'cod'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user?.displayName && !fullName) setFullName(user.displayName);
  }, [user?.displayName]);

  // Financial calculations
  const tax = parseFloat((subtotal * 0.08875).toFixed(2));
  const deliveryFee = deliveryType === 'delivery' ? (subtotal > 25 ? 0 : 2.5) : 0;
  const total = parseFloat((subtotal + tax + deliveryFee + tip).toFixed(2));

  // Phone input formatting & strict validation helper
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

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter your full name (at least 2 letters)';
    }

    const digitsOnlyPhone = phone.replace(/\D/g, '');
    if (digitsOnlyPhone.length !== 10) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    if (deliveryType === 'delivery') {
      if (!address.trim() || address.trim().length < 5) {
        newErrors.address = 'Please enter a full delivery street address';
      }
    }

    if (paymentMethod === 'card') {
      const cleanCard = cardNumber.replace(/\D/g, '');
      if (cleanCard.length < 15 || cleanCard.length > 16) {
        newErrors.cardNumber = 'Please enter a valid 16-digit card number';
      }
      if (!expiry.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)) {
        newErrors.expiry = 'MM/YY required';
      }
      if (cvv.replace(/\D/g, '').length < 3) {
        newErrors.cvv = 'CVV required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateForm()) return;
    if (items.length === 0) return;

    setIsSubmitting(true);
    try {
      const order = await coffeeApi.placeOrder({
        items,
        customer: {
          fullName,
          phoneNumber: phone,
          email: user?.email || undefined,
          deliveryType,
          deliveryAddress: deliveryType === 'delivery' ? address : undefined,
          paymentMethod,
        },
        subtotal,
        tax,
        deliveryFee,
        tip,
        total,
      });

      setConfirmedOrder(order);
      setActiveOrder(order);
      clearCart();
    } catch (err) {
      console.error('Order failed', err);
      setSubmitError('Unable to place order right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF7F2] shadow-2xl flex flex-col border-l border-[#E2D5C5]">
          
          {/* Header */}
          <div className="px-6 py-5 bg-[#FAF7F2] border-b border-[#EAE0D3] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="font-display font-bold text-xl text-[#2C1810]">Your Order</span>
              {items.length > 0 && !confirmedOrder && (
                <span className="bg-[#EAE0D3] text-[#4A2E1F] text-xs font-bold px-2 py-0.5 rounded-full">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
            <button
              onClick={() => {
                setConfirmedOrder(null);
                closeCart();
              }}
              className="p-2 rounded-full hover:bg-[#EFE8DF] text-[#6B5E57] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Confirmed Order State */}
            {confirmedOrder ? (
              <div className="text-center py-8 space-y-5 animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-2xl text-[#2C1810]">
                    Order Confirmed!
                  </h3>
                  <p className="text-sm text-[#7A6B63] mt-1">
                    Order {confirmedOrder.orderNumber} is now brewing.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E9DFD3] text-left text-xs space-y-2">
                  <div className="flex items-center justify-between font-semibold text-[#2C1810]">
                    <span>Estimated Time</span>
                    <span className="flex items-center gap-1 text-emerald-700">
                      <Clock className="w-3.5 h-3.5" /> 20-30 mins
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#6B5E57]">
                    <span>Customer</span>
                    <span className="font-medium text-[#2C1810]">{confirmedOrder.customer.fullName}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#6B5E57]">
                    <span>Fulfillment</span>
                    <span className="capitalize font-medium text-[#2C1810]">
                      {confirmedOrder.customer.deliveryType}
                    </span>
                  </div>
                  {confirmedOrder.customer.deliveryAddress && (
                    <div className="flex items-start justify-between text-[#6B5E57] pt-1 border-t border-[#F5EFE6]">
                      <span>Destination</span>
                      <span className="font-medium text-[#2C1810] max-w-[200px] text-right truncate">
                        {confirmedOrder.customer.deliveryAddress}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between font-bold text-[#2C1810] pt-2 border-t border-[#EAE0D3]">
                    <span>Total Paid</span>
                    <span className="text-sm font-sans">${confirmedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    onClick={() => {
                      const orderToTrack = confirmedOrder;
                      setConfirmedOrder(null);
                      closeCart();
                      openOrderTracker(orderToTrack);
                    }}
                    className="w-full py-3.5 rounded-full bg-[#1B3B2B] hover:bg-[#142D21] text-white font-semibold shadow-md flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Track Live Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setConfirmedOrder(null);
                      closeCart();
                    }}
                    className="w-full py-3 rounded-full bg-[#EFE8DF] hover:bg-[#E2D5C5] text-[#2C1810] font-semibold text-sm transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#EFE8DF] text-[#8A7970] flex items-center justify-center mx-auto">
                  <Store className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#2C1810]">
                  Your cart is empty
                </h3>
                <p className="text-xs text-[#7A6B63] max-w-xs mx-auto">
                  Explore our artisanal espresso drinks and seasonal favorites to get started!
                </p>
                <div className="flex flex-col items-center gap-2.5 pt-2">
                  <button
                    onClick={() => {
                      closeCart();
                      navigate('menu');
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#4A2E1F] text-white text-xs font-semibold shadow-sm"
                  >
                    Browse Menu
                  </button>
                  {activeOrder && (
                    <button
                      onClick={() => {
                        closeCart();
                        openOrderTracker(activeOrder);
                      }}
                      className="px-5 py-2 rounded-full border border-[#D9C8B5] bg-white hover:bg-[#F5EFE6] text-[#1B3B2B] text-xs font-semibold transition-colors"
                    >
                      Track Recent Order ({activeOrder.orderNumber})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-white border border-[#EBE1D4] shadow-xs flex items-center gap-3.5"
                    >
                      <img
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        className="w-14 h-14 rounded-lg object-cover bg-[#F5EFE8] shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display font-bold text-sm text-[#2C1810] truncate">
                            {item.menuItem.name}
                          </h4>
                          <span className="text-xs font-semibold text-[#5A3825] tabular-nums">
                            ${item.totalPrice.toFixed(2)}
                          </span>
                        </div>

                        <div className="text-[11px] text-[#7A6B63] truncate mt-0.5">
                          {item.options.size} · {item.options.milk}
                          {item.options.extraShot ? ' · +Shot' : ''}
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 bg-[#F5EFE6] rounded-md px-1.5 py-0.5">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:text-[#B86B35]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold text-[#2C1810] w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:text-[#B86B35]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-xs text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery vs Pickup Switch */}
                <div className="p-1 bg-[#EAE0D3] rounded-xl flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('delivery')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                      deliveryType === 'delivery'
                        ? 'bg-white text-[#2C1810] shadow-xs'
                        : 'text-[#6B5E57] hover:text-[#2C1810]'
                    }`}
                  >
                    <Bike className="w-3.5 h-3.5" />
                    <span>Home Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType('pickup')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                      deliveryType === 'pickup'
                        ? 'bg-white text-[#2C1810] shadow-xs'
                        : 'text-[#6B5E57] hover:text-[#2C1810]'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Café Pickup</span>
                  </button>
                </div>

                {/* Customer Checkout Form with Strict Client-Side Validation */}
                <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2C1810] uppercase tracking-wider">
                      Customer Information
                    </span>
                    {!user && (
                      <button
                        type="button"
                        onClick={() => void signInWithGoogle()}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B3B2B] hover:underline"
                      >
                        <LogIn className="w-3 h-3" />
                        <span>Sync with Google</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Alex Morgan"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                      Phone Number * (10-digit)
                    </label>
                    <input
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={phone}
                      onChange={handlePhoneChange}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.phone}
                      </p>
                    )}
                  </div>

                  {deliveryType === 'delivery' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                        Delivery Address *
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#8A7970] absolute left-3 top-2.5" />
                        <input
                          type="text"
                          placeholder="Street, Apt / Suite number"
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                          }}
                          className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                        />
                      </div>
                      {errors.address && (
                        <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {errors.address}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Tip selection */}
                  <div>
                    <label className="block text-xs font-semibold text-[#5A4D46] mb-1.5">
                      Barista Tip
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 0].map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => setTip(amount)}
                          className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            tip === amount
                              ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                              : 'bg-white border-[#D9C8B5] text-[#2C1810] hover:bg-[#F2ECE4]'
                          }`}
                        >
                          {amount === 0 ? 'None' : `$${amount}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-semibold text-[#5A4D46] mb-1.5">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'card', label: 'Credit Card' },
                        { id: 'apple_pay', label: 'Apple Pay' },
                        { id: 'cod', label: 'Cash / COD' },
                      ].map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPaymentMethod(p.id as any)}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-all truncate ${
                            paymentMethod === p.id
                              ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                              : 'bg-white border-[#D9C8B5] text-[#2C1810] hover:bg-[#F2ECE4]'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="space-y-2 p-3 bg-white rounded-xl border border-[#E9DFD3]">
                      <div>
                        <input
                          type="text"
                          placeholder="Card Number (16 digits)"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim();
                            setCardNumber(val);
                            if (errors.cardNumber) setErrors((prev) => ({ ...prev, cardNumber: '' }));
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#D9C8B5] text-xs text-[#2C1810]"
                        />
                        {errors.cardNumber && (
                          <p className="text-[10px] text-red-600 mt-0.5">{errors.cardNumber}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            maxLength={5}
                            value={expiry}
                            onChange={(e) => setExpiry(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#D9C8B5] text-xs text-[#2C1810]"
                          />
                          {errors.expiry && (
                            <p className="text-[10px] text-red-600 mt-0.5">{errors.expiry}</p>
                          )}
                        </div>
                        <div>
                          <input
                            type="password"
                            placeholder="CVV"
                            maxLength={4}
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#D9C8B5] text-xs text-[#2C1810]"
                          />
                          {errors.cvv && (
                            <p className="text-[10px] text-red-600 mt-0.5">{errors.cvv}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {submitError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{submitError}</span>
                    </p>
                  )}
                </form>

                {/* Order Cost Breakdown */}
                <div className="p-4 rounded-2xl bg-[#F0E6D8] border border-[#E0D2C0] space-y-2 text-xs">
                  <div className="flex justify-between text-[#6B5E57]">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-semibold">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#6B5E57]">
                    <span>Estimated Tax</span>
                    <span className="tabular-nums font-semibold">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#6B5E57]">
                    <span>Delivery Fee</span>
                    <span className="tabular-nums font-semibold">
                      {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  {tip > 0 && (
                    <div className="flex justify-between text-[#6B5E57]">
                      <span>Tip</span>
                      <span className="tabular-nums font-semibold">${tip.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-[#2C1810] pt-2 border-t border-[#DFD1BF]">
                    <span>Total</span>
                    <span className="tabular-nums font-sans">${total.toFixed(2)}</span>
                  </div>
                </div>
              </>
            )}

          </div>

          {/* Footer Submit CTA */}
          {items.length > 0 && !confirmedOrder && (
            <div className="p-6 bg-[#FAF7F2] border-t border-[#EAE0D3] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  navigate('checkout');
                }}
                className="w-full flex items-center justify-center gap-2.5 bg-[#1B3B2B] hover:bg-[#142D21] text-white font-semibold py-3.5 rounded-full transition-all duration-200 shadow-md"
              >
                <span>Open Full Checkout · ${total.toFixed(2)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="submit"
                form="checkout-form"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2.5 bg-[#4A2E1F] hover:bg-[#382115] disabled:opacity-50 text-white font-semibold py-2.5 rounded-full text-sm transition-all duration-200"
              >
                {isSubmitting ? (
                  <span>Brewing & Confirming...</span>
                ) : (
                  <span>Quick Place Order Here</span>
                )}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
