import React, { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2, AlertCircle, Calendar, ArrowRight, LogIn } from 'lucide-react';
import { coffeeApi } from '../services/apiClient';
import { useCart } from '../context/CartContext';
import { useFirebase } from '../context/FirebaseContext';
import { ContactMessage } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../lib/images';

const OPENING_HOURS = [
  { days: 'Monday – Friday', hours: '7:00 AM – 9:00 PM' },
  { days: 'Saturday', hours: '7:30 AM – 9:30 PM' },
  { days: 'Sunday', hours: '8:00 AM – 8:00 PM' },
  { days: 'Weekend Brunch Bakery', hours: 'Until 2:00 PM' },
];

export const ContactPage: React.FC = () => {
  const { openTableBooking, openOrderTracker } = useCart();
  const { user, signInWithGoogle } = useFirebase();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    if (user?.displayName && !name) setName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [user?.displayName, user?.email]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      errs.message = 'Please share at least 10 characters so we can help.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const saved = await coffeeApi.submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        subject,
        message: message.trim(),
      });
      setSubmittedMessage(saved);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2]">
      {/* Header */}
      <section className="border-b border-[#EAE0D3] bg-[#F5EFE6]/70 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#6B4B35] tracking-wide mb-3">
                Contact · Visit Our Café
              </p>
              <h1
                className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#2C1810] leading-[1.08] tracking-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                Say Hello or Stop By for a Cup
              </h1>
              <p className="text-base sm:text-lg text-[#6B5E57] leading-relaxed mb-7">
                Questions about private events, wholesale beans, catering, or an active delivery? Reach our café team directly or send a note below.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openTableBooking}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book a Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => openOrderTracker()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#F5EFE6] text-[#2C1810] border border-[#D9C8B5] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Track an Order</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-[#E5D8C7] shadow-lg h-64 sm:h-80 lg:h-full">
                <ResilientImage
                  src={IMAGES.cafeExteriorPatio}
                  alt="Exterior corner storefront of CoffeeShop at 123 Coffee Street"
                  fallbackLabel="CoffeeShop Flagship"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-5">
                <h2 className="font-display font-bold text-2xl text-[#2C1810]">
                  Store Information
                </h2>

                <div className="space-y-4 text-sm text-[#5E524D]">
                  <div className="flex items-start gap-3.5 pb-4 border-b border-[#ECE2D5]">
                    <MapPin className="w-5 h-5 text-[#B86B35] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#2C1810]">Flagship Café & Roastery</div>
                      <div>123 Coffee Street, New York, NY 10001</div>
                      <div className="text-xs text-[#7A6B63] mt-1">
                        Two blocks from Penn Station · Bicycle rack outside
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 pb-4 border-b border-[#ECE2D5]">
                    <Phone className="w-5 h-5 text-[#B86B35] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#2C1810]">Phone</div>
                      <a
                        href="tel:+15551234567"
                        className="hover:text-[#4A2E1F] underline underline-offset-4 tabular-nums"
                      >
                        +1 (555) 123-4567
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 pb-4 border-b border-[#ECE2D5]">
                    <Mail className="w-5 h-5 text-[#B86B35] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#2C1810]">Email</div>
                      <a
                        href="mailto:hello@coffeeshop.com"
                        className="hover:text-[#4A2E1F] underline underline-offset-4"
                      >
                        hello@coffeeshop.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hours Table */}
              <div className="p-6 rounded-2xl bg-[#F5EFE6] border border-[#E5D8C7]">
                <div className="flex items-center gap-2 font-display font-bold text-lg text-[#2C1810] mb-4">
                  <Clock className="w-5 h-5 text-[#B86B35]" />
                  <span>Opening Hours</span>
                </div>
                <dl className="space-y-3 text-sm">
                  {OPENING_HOURS.map((row) => (
                    <div
                      key={row.days}
                      className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#E7DAC9] last:border-b-0 last:pb-0"
                    >
                      <dt className="text-[#5E524D]">{row.days}</dt>
                      <dd className="font-semibold text-[#2C1810] tabular-nums whitespace-nowrap">
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Right Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#E6DACB] shadow-sm">
                {submittedMessage ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h2 className="font-display font-bold text-2xl text-[#2C1810]">
                      Message Received
                    </h2>
                    <p className="text-sm text-[#6B5E57] max-w-md mx-auto leading-relaxed">
                      Thanks, <strong>{submittedMessage.name}</strong>. We received your note regarding{' '}
                      <strong>{submittedMessage.subject}</strong> and will reply to{' '}
                      <strong>{submittedMessage.email}</strong> within one business day.
                    </p>
                    <p className="text-xs text-[#7A6B63] tabular-nums">
                      Reference ID: {submittedMessage.id}
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setSubmittedMessage(null)}
                        className="px-6 py-2.5 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-sm font-semibold transition-colors"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h2 className="font-display font-bold text-2xl text-[#2C1810] mb-1">
                        Send Us a Message
                      </h2>
                      <p className="text-sm text-[#6B5E57]">
                        Our café managers read every message and respond within 24 hours.
                      </p>
                      {!user && (
                        <button
                          type="button"
                          onClick={() => void signInWithGoogle()}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:underline"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Sign in with Google to save inquiry history to your account</span>
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact-name" className="block text-xs font-semibold text-[#4A3E39] mb-1.5">
                            Full Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                            }}
                            placeholder="Alex Morgan"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                          />
                          {errors.name && (
                            <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#4A3E39] mb-1.5">
                            Email Address
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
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

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#4A3E39] mb-1.5">
                            Phone (Optional)
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="(555) 123-4567"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                          />
                        </div>

                        <div>
                          <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#4A3E39] mb-1.5">
                            Topic
                          </label>
                          <select
                            id="contact-subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                          >
                            <option>General Inquiry</option>
                            <option>Catering & Events</option>
                            <option>Wholesale Roasted Beans</option>
                            <option>Order or Delivery Help</option>
                            <option>Careers at CoffeeShop</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#4A3E39] mb-1.5">
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          rows={5}
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                          }}
                          placeholder="Tell us how we can help..."
                          className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D9C8B5] text-sm text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35] resize-y"
                        />
                        {errors.message && (
                          <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" /> {errors.message}
                          </p>
                        )}
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#4A2E1F] hover:bg-[#382115] disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-sm"
                        >
                          <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
