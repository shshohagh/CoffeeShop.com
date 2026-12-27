import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Coffee,
  PackageCheck,
  Bike,
  Store,
  MapPin,
  Clock,
  Phone,
  Search,
  AlertCircle,
  FastForward,
  Wifi,
  WifiOff,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFirebase } from '../context/FirebaseContext';
import { coffeeApi } from '../services/apiClient';
import { Order, OrderStatus } from '../types';

interface StepDefinition {
  status: OrderStatus;
  label: string;
  sublabel: string;
  icon: React.ElementType;
}

const DELIVERY_STEPS: StepDefinition[] = [
  {
    status: 'confirmed',
    label: 'Order Confirmed',
    sublabel: 'Received by our espresso bar',
    icon: CheckCircle2,
  },
  {
    status: 'brewing',
    label: 'Grinding & Brewing',
    sublabel: 'Pulling espresso & steaming milk',
    icon: Coffee,
  },
  {
    status: 'quality_check',
    label: 'Sealed & Packed',
    sublabel: 'Insulated thermal cup carrier',
    icon: PackageCheck,
  },
  {
    status: 'out_for_delivery',
    label: 'Out for Delivery',
    sublabel: 'Courier en route to your door',
    icon: Bike,
  },
  {
    status: 'delivered',
    label: 'Delivered',
    sublabel: 'Enjoy your fresh coffee!',
    icon: MapPin,
  },
];

const PICKUP_STEPS: StepDefinition[] = [
  {
    status: 'confirmed',
    label: 'Order Confirmed',
    sublabel: 'Received by our espresso bar',
    icon: CheckCircle2,
  },
  {
    status: 'brewing',
    label: 'Grinding & Brewing',
    sublabel: 'Pulling espresso & steaming milk',
    icon: Coffee,
  },
  {
    status: 'quality_check',
    label: 'Finishing Touches',
    sublabel: 'Sleeve, lid & pickup label applied',
    icon: PackageCheck,
  },
  {
    status: 'ready',
    label: 'Ready for Pickup',
    sublabel: 'Waiting at Express Counter',
    icon: Store,
  },
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const OrderTrackerModal: React.FC = () => {
  const {
    isOrderTrackerOpen,
    closeOrderTracker,
    activeOrder,
    recentOrders,
    setActiveOrder,
    openCart,
  } = useCart();
  const { user, signInWithGoogle } = useFirebase();

  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [isOnline, setIsOnline] = useState<boolean>(() => coffeeApi.isOnline());
  const [isAdvancing, setIsAdvancing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOrderTrackerOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (!cleaned) {
      setLookupError('Enter an order number (e.g. #CS-1234)');
      return;
    }

    const found = await coffeeApi.getOrderByNumber(cleaned);
    if (!found) {
      setLookupError(`No order found matching "${cleaned}".`);
      return;
    }

    setLookupError('');
    setLookupInput('');
    setActiveOrder(found);
  };

  const handleAdvanceDemo = async () => {
    if (!activeOrder || isAdvancing) return;
    setIsAdvancing(true);
    try {
      const updated = await coffeeApi.advanceOrderStatus(activeOrder.id);
      if (updated) setActiveOrder(updated);
    } finally {
      setIsAdvancing(false);
    }
  };

  const steps =
    activeOrder?.customer.deliveryType === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
  const currentStepIdx = activeOrder
    ? Math.max(
        0,
        steps.findIndex((s) => s.status === activeOrder.status)
      )
    : 0;
  const isTerminal =
    activeOrder?.status === 'delivered' || activeOrder?.status === 'ready';
  const progressPercent =
    activeOrder?.courier?.progressPercent ??
    Math.round(((currentStepIdx + 1) / steps.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-tracker-title"
    >
      <div className="bg-[#FAF7F2] rounded-3xl max-w-2xl w-full max-h-[92vh] shadow-2xl border border-[#E2D5C5] relative flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-[#FAF7F2] border-b border-[#EAE0D3] flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#6B4B35]">
              {isOnline ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <Wifi className="w-3.5 h-3.5" />
                  <span>Live Order Sync</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Offline Cached View</span>
                </span>
              )}
              {activeOrder && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#4A2E1F]">{activeOrder.orderNumber}</span>
                </>
              )}
            </div>
            <h2
              id="order-tracker-title"
              className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1810] mt-0.5"
            >
              Real-Time Order Tracking
            </h2>
          </div>

          <button
            onClick={closeOrderTracker}
            aria-label="Close order tracker"
            className="p-2 rounded-full hover:bg-[#EFE8DF] text-[#6B5E57] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Order Lookup Bar & Recent Order Switcher */}
          <div className="space-y-3">
            <form onSubmit={handleLookup} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8A7970] absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => {
                    setLookupInput(e.target.value);
                    if (lookupError) setLookupError('');
                  }}
                  placeholder="Search order # (e.g. #CS-4821)"
                  className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white border border-[#D9C8B5] text-xs text-[#2C1810] focus:outline-hidden focus:ring-2 focus:ring-[#B86B35]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Find Order
              </button>
            </form>

            {lookupError && (
              <p className="text-[11px] text-red-600 flex items-center gap-1 pl-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{lookupError}</span>
              </p>
            )}

            {recentOrders.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-[11px] font-semibold text-[#7A6B63] shrink-0">
                  Recent:
                </span>
                {recentOrders.slice(0, 4).map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setActiveOrder(ord)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      activeOrder?.id === ord.id
                        ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                        : 'bg-white border-[#D9C8B5] text-[#4A2E1F] hover:bg-[#F2ECE4]'
                    }`}
                  >
                    {ord.orderNumber} · ${ord.total.toFixed(2)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!activeOrder ? (
            <div className="text-center py-12 px-4 rounded-2xl bg-white border border-[#EAE0D3] space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EFE8DF] text-[#4A2E1F] flex items-center justify-center mx-auto">
                <Coffee className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#2C1810]">
                  No Active Order Yet
                </h3>
                <p className="text-xs text-[#7A6B63] max-w-xs mx-auto mt-1">
                  Place an order from our menu to watch your espresso brew and track your courier in real time.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  onClick={() => {
                    closeOrderTracker();
                    openCart();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  <span>Open Cart & Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FAF7F2] hover:bg-[#EFE8DF] border border-[#D9C8B5] text-[#2C1810] text-xs font-semibold transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#B86B35]" />
                    <span>Sign In to Load Past Orders</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Hero ETA Banner */}
              <div className="p-5 rounded-2xl bg-[#1B3B2B] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-white/75 font-medium">
                    {activeOrder.customer.deliveryType === 'delivery'
                      ? 'Home Delivery'
                      : 'Café Express Pickup'}{' '}
                    · {activeOrder.customer.fullName}
                  </div>
                  <div className="font-display font-extrabold text-2xl mt-0.5">
                    {steps[currentStepIdx]?.label}
                  </div>
                  <p className="text-xs text-white/80 mt-0.5">
                    {steps[currentStepIdx]?.sublabel}
                  </p>
                </div>

                <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-left sm:text-right shrink-0">
                  <div className="text-[11px] text-white/75 flex items-center sm:justify-end gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{isTerminal ? 'Completed' : 'Estimated Arrival'}</span>
                  </div>
                  <div className="font-display font-bold text-xl tabular-nums mt-0.5">
                    {isTerminal
                      ? formatTime(
                          activeOrder.statusHistory[activeOrder.statusHistory.length - 1]
                            ?.timestamp || activeOrder.createdAt
                        )
                      : `${activeOrder.courier?.etaMinutes ?? Math.max(2, (steps.length - 1 - currentStepIdx) * 6)} mins`}
                  </div>
                </div>
              </div>

              {/* Delivery Route & Courier Telemetry Card */}
              {activeOrder.customer.deliveryType === 'delivery' && (
                <div className="p-5 rounded-2xl bg-white border border-[#E8DFD3] space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#2C1810]">Live Delivery Route</span>
                    <span className="font-semibold text-[#B86B35] tabular-nums">
                      {progressPercent}% complete
                    </span>
                  </div>

                  {/* Animated Route Track */}
                  <div className="relative pt-2 pb-1">
                    <div className="h-2 w-full bg-[#EFE8DF] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1B3B2B] rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    {/* Moving Courier Pin */}
                    <div
                      className="absolute -top-1 -translate-x-1/2 transition-all duration-700 ease-out"
                      style={{ left: `${Math.min(96, Math.max(4, progressPercent))}%` }}
                    >
                      <div className="w-7 h-7 rounded-full bg-[#4A2E1F] text-white border-2 border-white shadow-md flex items-center justify-center">
                        <Bike className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div className="flex items-start justify-between text-[11px] text-[#7A6B63] mt-3 gap-4">
                      <div className="max-w-[45%]">
                        <div className="font-semibold text-[#2C1810]">CoffeeShop Roastery</div>
                        <div className="truncate">123 Coffee Street</div>
                      </div>
                      <div className="text-right max-w-[45%]">
                        <div className="font-semibold text-[#2C1810]">Destination</div>
                        <div className="truncate">
                          {activeOrder.customer.deliveryAddress || 'Customer Address'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {activeOrder.courier && (
                    <div className="pt-3 border-t border-[#F2ECE4] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#EFE8DF] text-[#4A2E1F] flex items-center justify-center font-display font-bold text-xs">
                          {activeOrder.courier.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#2C1810]">
                            {activeOrder.courier.name}
                          </div>
                          <div className="text-[11px] text-[#7A6B63]">
                            {activeOrder.courier.vehicle}
                          </div>
                        </div>
                      </div>
                      <a
                        href={`tel:${activeOrder.courier.phone.replace(/[^\d+]/g, '')}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF7F2] hover:bg-[#EFE8DF] border border-[#D9C8B5] text-xs font-semibold text-[#4A2E1F] transition-colors whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Courier</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Step-by-Step Progress Timeline */}
              <div className="p-5 rounded-2xl bg-white border border-[#E8DFD3]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-sm text-[#2C1810]">
                    Brew & Fulfillment Progress
                  </h3>
                  {!isTerminal && (
                    <button
                      type="button"
                      onClick={handleAdvanceDemo}
                      disabled={isAdvancing}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#EFE8DF] border border-[#D9C8B5] text-[11px] font-semibold text-[#4A2E1F] transition-colors"
                    >
                      <FastForward className="w-3 h-3" />
                      <span>Next Stage</span>
                    </button>
                  )}
                </div>

                <ol className="space-y-4">
                  {steps.map((step, idx) => {
                    const Icon = step.icon;
                    const historyMatch = activeOrder.statusHistory.find(
                      (h) => h.status === step.status
                    );
                    const isCompleted = idx < currentStepIdx || (idx === currentStepIdx && isTerminal);
                    const isCurrent = idx === currentStepIdx && !isTerminal;

                    return (
                      <li key={step.status} className="flex items-start gap-3.5 relative">
                        {/* Vertical connector line */}
                        {idx < steps.length - 1 && (
                          <div
                            className={`absolute left-4 top-8 w-0.5 h-6 transition-colors ${
                              idx < currentStepIdx ? 'bg-[#1B3B2B]' : 'bg-[#EAE0D3]'
                            }`}
                          />
                        )}

                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isCompleted
                              ? 'bg-[#1B3B2B] text-white'
                              : isCurrent
                              ? 'bg-[#B86B35] text-white ring-4 ring-[#B86B35]/20'
                              : 'bg-[#F5EFE6] text-[#9A8B82] border border-[#E2D5C5]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs sm:text-sm font-bold ${
                                isCompleted || isCurrent ? 'text-[#2C1810]' : 'text-[#8A7970]'
                              }`}
                            >
                              {step.label}
                            </span>
                            <span className="text-[11px] text-[#7A6B63] tabular-nums shrink-0">
                              {historyMatch
                                ? formatTime(historyMatch.timestamp)
                                : isCurrent
                                ? 'In progress'
                                : 'Pending'}
                            </span>
                          </div>
                          <p className="text-xs text-[#7A6B63] mt-0.5">
                            {historyMatch?.description || step.sublabel}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Order Items Receipt */}
              <div className="p-5 rounded-2xl bg-[#F5EFE6] border border-[#E2D5C5] space-y-3 text-xs">
                <div className="flex items-center justify-between font-bold text-[#2C1810]">
                  <span>Order Summary ({activeOrder.items.length} items)</span>
                  <span className="tabular-nums font-sans">
                    ${activeOrder.total.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E2D5C5]">
                  {activeOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2">
                      <div className="text-[#4A3E39] truncate">
                        <span className="font-semibold text-[#2C1810]">
                          {item.quantity}× {item.menuItem.name}
                        </span>{' '}
                        <span className="text-[11px] text-[#7A6B63]">
                          ({item.options.size}, {item.options.milk})
                        </span>
                      </div>
                      <span className="font-semibold text-[#2C1810] tabular-nums shrink-0">
                        ${item.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF7F2] border-t border-[#EAE0D3] flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-[#7A6B63]">
            Need help? Call +1 (555) 123-4567
          </span>
          <button
            onClick={closeOrderTracker}
            className="px-6 py-2 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Compact floating live status bar shown when an order is active and the tracker modal is closed.
 */
export const LiveOrderFloatingBar: React.FC = () => {
  const { activeOrder, isOrderTrackerOpen, openOrderTracker, isCartOpen } = useCart();
  const [dismissedOrderId, setDismissedOrderId] = useState<string | null>(null);

  if (!activeOrder || isOrderTrackerOpen || isCartOpen) return null;
  if (dismissedOrderId === activeOrder.id) return null;

  const isTerminal =
    activeOrder.status === 'delivered' || activeOrder.status === 'ready';

  const statusLabels: Record<Order['status'], string> = {
    confirmed: 'Order Confirmed',
    brewing: 'Grinding & Brewing',
    quality_check: 'Sealed & Packed',
    out_for_delivery: 'Out for Delivery',
    ready: 'Ready for Pickup',
    delivered: 'Delivered',
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100%-2rem)] sm:w-auto">
      <div className="bg-[#1B3B2B] text-white rounded-2xl shadow-2xl border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => openOrderTracker(activeOrder)}
          className="flex items-center gap-3 text-left min-w-0 flex-1 group"
        >
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            {activeOrder.status === 'out_for_delivery' ? (
              <Bike className="w-4 h-4 text-[#E0A96D]" />
            ) : (
              <Coffee className="w-4 h-4 text-[#E0A96D]" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              {!isTerminal && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              )}
              <span className="font-mono">{activeOrder.orderNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isTerminal
                  ? 'Complete'
                  : `${activeOrder.courier?.etaMinutes ?? 12}m ETA`}
              </span>
            </div>
            <div className="font-display font-bold text-sm truncate group-hover:underline">
              {statusLabels[activeOrder.status]}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openOrderTracker(activeOrder)}
            className="px-3 py-1.5 rounded-full bg-white text-[#1B3B2B] hover:bg-[#F2ECE4] text-xs font-bold whitespace-nowrap transition-colors"
          >
            Track
          </button>
          <button
            type="button"
            aria-label="Dismiss order tracker bar"
            onClick={() => setDismissedOrderId(activeOrder.id)}
            className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
