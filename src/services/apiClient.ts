import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { MenuItem, Order, OrderStatus, OrderStatusEvent, TableBooking, Testimonial } from '../types';

// Storage keys for persistent mock backend
const STORAGE_ORDERS_KEY = 'coffeeshop_orders_v1';
const STORAGE_BOOKINGS_KEY = 'coffeeshop_bookings_v1';
const AUTH_TOKEN_KEY = 'coffeeshop_auth_token';

// Base API URL configuration
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

// Instantiate standardized Axios client
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: attach bearer token and offline check
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Check offline status
    if (typeof window !== 'undefined' && !navigator.onLine) {
      // Flag request for offline handler
      (config as unknown as { isOffline?: boolean }).isOffline = true;
    }

    // Attach Bearer token if present
    const token = typeof window !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) || 'demo_guest_bearer_token_2025' : '';
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor: standard error handling & normalized responses
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      // Server responded with error status code
      console.warn(`[API Error ${error.response.status}]:`, error.response.data);
    } else if (error.request) {
      // Request was made but no response (network down / offline)
      console.warn('[Network/Offline Error]: Server did not respond. Using offline fallback.');
    }
    return Promise.reject(error);
  }
);

// Initial default menu catalog matching wireframe
export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    category: 'hot',
    price: 4.99,
    description: 'Equal parts dark espresso, steamed velvety milk, and thick silky foam with signature rosette art.',
    image: '/src/assets/images/hero_cappuccino_latte_art_1794499928007.jpg',
    isPopular: true,
    calories: 140,
  },
  {
    id: 'iced-coffee',
    name: 'Iced Coffee',
    category: 'iced',
    price: 4.99,
    description: 'Freshly brewed premium roast poured over crystal clear ice cubes with a splash of cream.',
    image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    isPopular: true,
    calories: 90,
  },
  {
    id: 'espresso',
    name: 'Espresso',
    category: 'espresso',
    price: 3.99,
    description: 'Double shot of intensely aromatic arabica with rich golden-hazelnut crema.',
    image: '/src/assets/images/hero_cappuccino_latte_art_1794499928007.jpg',
    isPopular: false,
    calories: 10,
  },
  {
    id: 'mocha',
    name: 'Mocha',
    category: 'hot',
    price: 5.49,
    description: 'Rich dark Dutch cocoa blended with espresso, steamed milk, and crowned with fresh whipped cream.',
    image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    isPopular: true,
    calories: 290,
  },
  {
    id: 'caramel-macchiato',
    name: 'Caramel Macchiato',
    category: 'specials',
    price: 5.99,
    description: 'Freshly steamed milk with vanilla-flavored syrup, marked with espresso and drizzled with sweet caramel.',
    image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    isPopular: true,
    calories: 250,
  },
  {
    id: 'vanilla-latte',
    name: 'Vanilla Latte',
    category: 'specials',
    price: 5.49,
    description: 'Smooth espresso, rich Madagascar vanilla bean syrup, and steamed microfoam milk.',
    image: '/src/assets/images/hero_cappuccino_latte_art_1794499928007.jpg',
    isPopular: false,
    calories: 210,
  },
  {
    id: 'cold-brew',
    name: 'Cold Brew',
    category: 'iced',
    price: 4.99,
    description: 'Slow-steeped for 20 hours in cold filtered water for an ultra-smooth, naturally sweet brew.',
    image: '/src/assets/images/iced_caramel_macchiato_1794499937755.jpg',
    isPopular: true,
    calories: 15,
  },
  {
    id: 'artisan-croissant',
    name: 'Butter Croissant',
    category: 'bakery',
    price: 3.75,
    description: 'Golden flaky French pastry baked fresh every morning with 82% Normandy butter.',
    image: '/src/assets/images/cozy_cafe_interior_1794499927872.jpg',
    isPopular: false,
    calories: 260,
  },
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'sarah-mitchell',
    name: 'Sarah Mitchell',
    role: 'Regular Customer',
    quote: 'CoffeeShop.com has the best coffee in town! Highly recommended.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'david-johnson',
    name: 'David Johnson',
    role: 'Regular Customer',
    quote: 'Amazing taste and super friendly staff. Love this place!',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'emily-carter',
    name: 'Emily Carter',
    role: 'Regular Customer',
    quote: 'A perfect spot to relax and enjoy coffee. The vibe is unmatched.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  },
];

// Live Order Event Bus for real-time component updates
const orderEventBus = typeof window !== 'undefined' ? new EventTarget() : null;
const activeSimulations = new Map<string, number>();

const DELIVERY_SEQUENCE: OrderStatus[] = [
  'confirmed',
  'brewing',
  'quality_check',
  'out_for_delivery',
  'delivered',
];

const PICKUP_SEQUENCE: OrderStatus[] = [
  'confirmed',
  'brewing',
  'quality_check',
  'ready',
];

const STATUS_META: Record<OrderStatus, { title: string; description: string; etaMinutes: number; progress: number }> = {
  confirmed: {
    title: 'Order Confirmed',
    description: 'Ticket received by our espresso bar.',
    etaMinutes: 24,
    progress: 12,
  },
  brewing: {
    title: 'Grinding & Brewing',
    description: 'Barista is pulling your fresh shots and steaming milk.',
    etaMinutes: 18,
    progress: 38,
  },
  quality_check: {
    title: 'Sealed & Packed',
    description: 'Cup sealed in thermal carrier for peak temperature.',
    etaMinutes: 12,
    progress: 62,
  },
  out_for_delivery: {
    title: 'Out for Delivery',
    description: 'Courier is on the way to your address.',
    etaMinutes: 7,
    progress: 82,
  },
  ready: {
    title: 'Ready for Pickup',
    description: 'Waiting hot at the Express Pickup Counter.',
    etaMinutes: 0,
    progress: 100,
  },
  delivered: {
    title: 'Delivered',
    description: 'Delivered to your door. Enjoy every sip!',
    etaMinutes: 0,
    progress: 100,
  },
};

function readStoredOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '[]') as Order[];
    return raw.map((o) => {
      if (Array.isArray(o.statusHistory) && o.statusHistory.length > 0) {
        return o;
      }
      const meta = STATUS_META[o.status] || STATUS_META.confirmed;
      return {
        ...o,
        estimatedArrivalAt:
          o.estimatedArrivalAt || new Date(Date.now() + meta.etaMinutes * 60000).toISOString(),
        statusHistory: [
          {
            status: o.status || 'confirmed',
            title: meta.title,
            description: meta.description,
            timestamp: o.createdAt || new Date().toISOString(),
          },
        ],
      };
    });
  } catch {
    return [];
  }
}

function writeStoredOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  } catch (err) {
    console.error('Failed to persist order locally', err);
  }
}

function emitOrderUpdate(order: Order) {
  if (!orderEventBus) return;
  orderEventBus.dispatchEvent(new CustomEvent(`order:${order.id}`, { detail: order }));
  orderEventBus.dispatchEvent(new CustomEvent('order:any', { detail: order }));
}

function getNextStatus(order: Order): OrderStatus | null {
  const sequence = order.customer.deliveryType === 'pickup' ? PICKUP_SEQUENCE : DELIVERY_SEQUENCE;
  const idx = sequence.indexOf(order.status);
  if (idx === -1 || idx >= sequence.length - 1) return null;
  return sequence[idx + 1];
}

function startRealtimeSimulation(orderId: string) {
  if (typeof window === 'undefined') return;
  if (activeSimulations.has(orderId)) return;

  const tick = () => {
    const orders = readStoredOrders();
    const targetIndex = orders.findIndex((o) => o.id === orderId);
    if (targetIndex === -1) {
      activeSimulations.delete(orderId);
      return;
    }

    const current = orders[targetIndex];
    const nextStatus = getNextStatus(current);
    if (!nextStatus) {
      activeSimulations.delete(orderId);
      return;
    }

    const meta = STATUS_META[nextStatus];
    const nextEvent: OrderStatusEvent = {
      status: nextStatus,
      title: meta.title,
      description: meta.description,
      timestamp: new Date().toISOString(),
    };

    const updatedOrder: Order = {
      ...current,
      status: nextStatus,
      estimatedArrivalAt: new Date(Date.now() + meta.etaMinutes * 60000).toISOString(),
      statusHistory: [...current.statusHistory, nextEvent],
      courier:
        current.customer.deliveryType === 'delivery'
          ? {
              name: current.courier?.name || 'Mateo Rivera',
              vehicle: current.courier?.vehicle || 'Thermal E-Bike #14',
              phone: current.courier?.phone || '+1 (555) 892-4410',
              etaMinutes: meta.etaMinutes,
              progressPercent: meta.progress,
            }
          : undefined,
    };

    orders[targetIndex] = updatedOrder;
    writeStoredOrders(orders);
    emitOrderUpdate(updatedOrder);

    // Schedule next transition if not terminal
    if (getNextStatus(updatedOrder)) {
      const timer = window.setTimeout(tick, 6500);
      activeSimulations.set(orderId, timer);
    } else {
      activeSimulations.delete(orderId);
    }
  };

  const initialTimer = window.setTimeout(tick, 5500);
  activeSimulations.set(orderId, initialTimer);
}

// Clean API Service abstraction
export const coffeeApi = {
  // Check client connectivity
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  },

  // Get full menu catalog
  async getMenu(): Promise<MenuItem[]> {
    try {
      // Attempt remote fetch via axios client; fallback to initial state seamlessly
      const res = await apiClient.get<MenuItem[]>('/menu').catch(() => null);
      if (res && res.data) return res.data;
    } catch {
      // offline fallback
    }
    return INITIAL_MENU;
  },

  // Submit new customer order
  async placeOrder(
    orderPayload: Omit<
      Order,
      'id' | 'orderNumber' | 'createdAt' | 'status' | 'statusHistory' | 'estimatedArrivalAt' | 'courier'
    >
  ): Promise<Order> {
    const now = new Date();
    const initialMeta = STATUS_META.confirmed;
    const isDelivery = orderPayload.customer.deliveryType === 'delivery';

    const newOrder: Order = {
      ...orderPayload,
      id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderNumber: `#CS-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: now.toISOString(),
      estimatedArrivalAt: new Date(now.getTime() + initialMeta.etaMinutes * 60000).toISOString(),
      status: 'confirmed',
      statusHistory: [
        {
          status: 'confirmed',
          title: initialMeta.title,
          description: initialMeta.description,
          timestamp: now.toISOString(),
        },
      ],
      courier: isDelivery
        ? {
            name: 'Mateo Rivera',
            vehicle: 'Thermal E-Bike #14',
            phone: '+1 (555) 892-4410',
            etaMinutes: initialMeta.etaMinutes,
            progressPercent: initialMeta.progress,
          }
        : undefined,
    };

    // Attempt optional server POST via Axios client while gracefully keeping local persistence
    await apiClient.post('/orders', newOrder).catch(() => null);
    await new Promise((resolve) => setTimeout(resolve, 450));

    const stored = readStoredOrders();
    stored.unshift(newOrder);
    writeStoredOrders(stored);
    emitOrderUpdate(newOrder);
    startRealtimeSimulation(newOrder.id);

    return newOrder;
  },

  // Fetch all stored orders
  async getOrders(): Promise<Order[]> {
    const res = await apiClient.get<Order[]>('/orders').catch(() => null);
    if (res && Array.isArray(res.data)) return res.data;
    return readStoredOrders();
  },

  // Lookup order by order number (e.g. #CS-1234 or 1234) or id
  async getOrderByNumber(query: string): Promise<Order | null> {
    const clean = query.trim().toUpperCase().replace(/^#/, '');
    if (!clean) return null;
    const orders = readStoredOrders();
    return (
      orders.find(
        (o) =>
          o.id.toUpperCase() === clean ||
          o.orderNumber.toUpperCase().replace(/^#/, '') === clean ||
          o.orderNumber.toUpperCase().replace(/^#CS-/, '') === clean
      ) || null
    );
  },

  // Manually advance order to next stage (useful for live demo/testing)
  async advanceOrderStatus(orderId: string): Promise<Order | null> {
    const orders = readStoredOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return null;

    const current = orders[idx];
    const nextStatus = getNextStatus(current);
    if (!nextStatus) return current;

    // Clear pending timer and reschedule cleanly
    const existingTimer = activeSimulations.get(orderId);
    if (existingTimer && typeof window !== 'undefined') {
      window.clearTimeout(existingTimer);
      activeSimulations.delete(orderId);
    }

    const meta = STATUS_META[nextStatus];
    const updatedOrder: Order = {
      ...current,
      status: nextStatus,
      estimatedArrivalAt: new Date(Date.now() + meta.etaMinutes * 60000).toISOString(),
      statusHistory: [
        ...current.statusHistory,
        {
          status: nextStatus,
          title: meta.title,
          description: meta.description,
          timestamp: new Date().toISOString(),
        },
      ],
      courier:
        current.customer.deliveryType === 'delivery'
          ? {
              name: current.courier?.name || 'Mateo Rivera',
              vehicle: current.courier?.vehicle || 'Thermal E-Bike #14',
              phone: current.courier?.phone || '+1 (555) 892-4410',
              etaMinutes: meta.etaMinutes,
              progressPercent: meta.progress,
            }
          : undefined,
    };

    orders[idx] = updatedOrder;
    writeStoredOrders(orders);
    emitOrderUpdate(updatedOrder);

    if (getNextStatus(updatedOrder)) {
      startRealtimeSimulation(updatedOrder.id);
    }

    return updatedOrder;
  },

  // Subscribe to real-time updates for a specific order
  subscribeToOrderStatus(orderId: string, onUpdate: (order: Order) => void): () => void {
    // Ensure simulation is running if order is still active
    const existing = readStoredOrders().find((o) => o.id === orderId);
    if (existing && getNextStatus(existing)) {
      startRealtimeSimulation(orderId);
    }

    if (!orderEventBus) return () => {};

    const handler = (event: Event) => {
      const custom = event as CustomEvent<Order>;
      if (custom.detail) {
        onUpdate(custom.detail);
      }
    };

    const eventName = `order:${orderId}`;
    orderEventBus.addEventListener(eventName, handler);

    return () => {
      orderEventBus.removeEventListener(eventName, handler);
    };
  },

  // Book a table reservation
  async bookTable(bookingPayload: Omit<TableBooking, 'id' | 'createdAt'>): Promise<TableBooking> {
    const newBooking: TableBooking = {
      ...bookingPayload,
      id: `tbl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
    };

    // Simulate realistic network roundtrip
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (typeof window !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_BOOKINGS_KEY) || '[]');
        stored.unshift(newBooking);
        localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(stored));
      } catch (err) {
        console.error('Failed to persist booking', err);
      }
    }

    return newBooking;
  },

  // Retrieve testimonials
  async getTestimonials(): Promise<Testimonial[]> {
    return INITIAL_TESTIMONIALS;
  },
};
