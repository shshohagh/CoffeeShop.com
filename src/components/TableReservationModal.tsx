import React, { useEffect, useState } from 'react';
import { X, Calendar, Clock, Users, CheckCircle2, AlertCircle, LogIn } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFirebase } from '../context/FirebaseContext';
import { coffeeApi } from '../services/apiClient';
import { TableBooking } from '../types';

export const TableReservationModal: React.FC = () => {
  const { isTableBookingOpen, closeTableBooking } = useCart();
  const { user, signInWithGoogle } = useFirebase();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [time, setTime] = useState('11:00 AM');
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<TableBooking | null>(null);

  useEffect(() => {
    if (user?.displayName && !name) setName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [user?.displayName, user?.email]);

  if (!isTableBookingOpen) return null;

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

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Please provide your full name (min 2 characters)';
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      errs.phone = 'Please provide a valid 10-digit phone number';
    }
    if (email && !email.includes('@')) {
      errs.email = 'Please provide a valid email address';
    }
    if (guests < 1 || guests > 12) {
      errs.guests = 'Party size must be between 1 and 12 guests';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const booking = await coffeeApi.bookTable({
        name,
        phone,
        email: email || `${name.toLowerCase().replace(/\s+/g, '')}@example.com`,
        guests,
        date,
        time,
        notes,
      });
      setConfirmedBooking(booking);
    } catch (err) {
      console.error('Reservation error', err);
      setSubmitError('Unable to confirm your reservation right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#E2D5C5] relative overflow-hidden">
        <button
          onClick={closeTableBooking}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#EFE8DF] text-[#6B5E57] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedBooking ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="font-display font-extrabold text-2xl text-[#2C1810]">
              Table Reserved!
            </h3>
            <p className="text-xs text-[#7A6B63] max-w-sm mx-auto">
              We look forward to hosting you at CoffeeShop. A confirmation SMS was dispatched to {confirmedBooking.phone}.
            </p>

            <div className="p-4 rounded-2xl bg-white border border-[#E9DFD3] text-left text-xs space-y-2 mt-4">
              <div className="flex justify-between font-bold text-[#2C1810]">
                <span>Reservation ID</span>
                <span className="font-mono text-[#B86B35]">{confirmedBooking.id}</span>
              </div>
              <div className="flex justify-between text-[#6B5E57]">
                <span>Guest</span>
                <span className="font-semibold text-[#2C1810]">{confirmedBooking.name}</span>
              </div>
              <div className="flex justify-between text-[#6B5E57]">
                <span>Date & Time</span>
                <span className="font-semibold text-[#2C1810]">{confirmedBooking.date} at {confirmedBooking.time}</span>
              </div>
              <div className="flex justify-between text-[#6B5E57]">
                <span>Party Size</span>
                <span className="font-semibold text-[#2C1810]">{confirmedBooking.guests} People</span>
              </div>
            </div>

            <button
              onClick={() => {
                setConfirmedBooking(null);
                closeTableBooking();
              }}
              className="w-full mt-4 py-3 rounded-full bg-[#4A2E1F] text-white font-semibold text-sm shadow-md hover:bg-[#382115]"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <span className="px-3.5 py-1 rounded-full bg-[#EAE0D3] text-xs font-semibold text-[#6B4B35]">
                Café Reservation
              </span>
              <h3 className="font-display font-bold text-2xl text-[#2C1810] mt-2">
                Book a Cozy Table
              </h3>
              <p className="text-xs text-[#7A6B63] mt-1">
                Reserve your favorite nook for coffee meetings, quiet study, or brunch.
              </p>
              {!user && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1B3B2B] hover:underline"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in with Google to save reservation to your account</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Jordan Lee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
                />
                {errors.name && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                    Phone (10-digit) *
                  </label>
                  <input
                    type="tel"
                    placeholder="(555) 000-0000"
                    value={phone}
                    onChange={handlePhoneChange}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
                  />
                  {errors.phone && (
                    <p className="text-[10px] text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                    Party Size (Guests) *
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-[#8A7970] absolute left-3 top-2.5" />
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={guests}
                      onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
                    />
                  </div>
                  {errors.guests && (
                    <p className="text-[10px] text-red-600 mt-1">{errors.guests}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                    Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#8A7970] absolute left-3 top-2.5" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                    Preferred Time *
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-[#8A7970] absolute left-3 top-2.5" />
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
                    >
                      {['8:00 AM', '9:30 AM', '11:00 AM', '12:30 PM', '2:00 PM', '3:30 PM', '5:00 PM', '6:30 PM', '8:00 PM'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A4D46] mb-1">
                  Special Notes or Seating Request (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Window booth, quiet corner with outlet"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:ring-2 focus:ring-[#B86B35] focus:outline-hidden"
                />
              </div>

              {submitError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{submitError}</span>
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-full bg-[#4A2E1F] hover:bg-[#382115] disabled:opacity-50 text-white font-semibold text-sm shadow-md transition-all active:scale-98"
                >
                  {isSubmitting ? 'Confirming Reservation...' : 'Confirm Table Booking'}
                </button>
              </div>
            </form>
          </>
        )}

      </div>
    </div>
  );
};
