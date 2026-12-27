import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { IMAGES } from '../lib/images';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ContactMessage,
  MenuItem,
  Order,
  OrderCourier,
  OrderCustomerDetails,
  OrderStatus,
  OrderStatusEvent,
  TableBooking,
  Testimonial,
} from '../types';

// Storage keys for local offline cache / unauthenticated session fallback
const STORAGE_ORDERS_KEY = 'coffeeshop_orders_v1';
const STORAGE_BOOKINGS_KEY = 'coffeeshop_bookings_v1';
const STORAGE_CONTACT_KEY = 'coffeeshop_contact_messages_v1';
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

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined' && !navigator.onLine) {
      (config as unknown as { isOffline?: boolean }).isOffline = true;
    }

    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem(AUTH_TOKEN_KEY) || 'demo_guest_bearer_token_2025'
        : '';
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      console.warn(`[API Error ${error.response.status}]:`, error.response.data);
    } else if (error.request) {
      console.warn('[Network/Offline Error]: Using offline cache.');
    }
    return Promise.reject(error);
  }
);

// Initial default menu catalog using bundled Vite ES imports for Vercel production builds
export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    category: 'hot',
    price: 4.99,
    description:
      'Equal parts dark espresso, steamed velvety milk, and thick silky foam with signature rosette art.',
    image: IMAGES.heroCappuccinoLatteArt,
    isPopular: true,
    calories: 140,
    dietary: 'Oat option',
  },
  {
    id: 'espresso',
    name: 'Double Espresso',
    category: 'espresso',
    price: 3.99,
    description:
      'Intensely aromatic double shot of single-origin arabica with golden tiger-striped crema.',
    image: IMAGES.espressoExtractionBarista,
    isPopular: true,
    calories: 10,
    dietary: 'Dairy-free',
  },
  {
    id: 'pour-over-v60',
    name: 'Ethiopian V60 Pour-Over',
    category: 'hot',
    price: 5.75,
    description:
      'Hand-poured washed Yirgacheffe highlighting jasmine blossom, bergamot, and sweet peach notes.',
    image: IMAGES.pourOverV60Brew,
    isPopular: true,
    calories: 5,
    dietary: 'Vegan',
  },
  {
    id: 'caramel-macchiato',
    name: 'Iced Caramel Macchiato',
    category: 'specials',
    price: 5.99,
    description:
      'Cold milk with Madagascar vanilla, layered dark espresso, whipped cream, and salted caramel drizzle.',
    image: IMAGES.icedCaramelMacchiato,
    isPopular: true,
    calories: 250,
    dietary: 'Signature',
  },
  {
    id: 'iced-coffee',
    name: 'Iced Coffee',
    category: 'iced',
    price: 4.99,
    description:
      'Freshly brewed house blend flash-chilled over clear ice with an optional splash of cream.',
    image: IMAGES.icedCaramelMacchiato,
    isPopular: true,
    calories: 90,
    dietary: 'Low calorie',
  },
  {
    id: 'mocha',
    name: 'Velvet Mocha',
    category: 'hot',
    price: 5.49,
    description:
      'Rich dark Dutch cocoa melted into double espresso, steamed milk, and lightly sweetened cream.',
    image: IMAGES.heroCappuccinoLatteArt,
    isPopular: true,
    calories: 290,
    dietary: 'Vegetarian',
  },
  {
    id: 'vanilla-latte',
    name: 'Vanilla Bean Latte',
    category: 'specials',
    price: 5.49,
    description:
      'Smooth house espresso, house-steeped Madagascar vanilla syrup, and silky microfoam milk.',
    image: IMAGES.heroCappuccinoLatteArt,
    isPopular: false,
    calories: 210,
    dietary: 'Oat option',
  },
  {
    id: 'cold-brew',
    name: 'Slow-Steep Cold Brew',
    category: 'iced',
    price: 4.99,
    description:
      'Steeped 20 hours in cold filtered water for smooth dark chocolate depth and low acidity.',
    image: IMAGES.icedCaramelMacchiato,
    isPopular: true,
    calories: 15,
    dietary: 'Vegan',
  },
  {
    id: 'cortado',
    name: 'Classic Cortado',
    category: 'espresso',
    price: 4.25,
    description:
      'Balanced 1:1 pairing of ristretto espresso and warm lightly textured milk served in a gibraltar glass.',
    image: IMAGES.espressoExtractionBarista,
    isPopular: false,
    calories: 70,
    dietary: 'Oat option',
  },
  {
    id: 'artisan-croissant',
    name: 'Butter Croissant',
    category: 'bakery',
    price: 3.75,
    description:
      'Golden laminated French pastry baked each dawn using cultured 82% Normandy butter.',
    image: IMAGES.bakeryButterCroissants,
    isPopular: true,
    calories: 260,
    dietary: 'Baked daily',
  },
  {
    id: 'almond-pain-au-chocolat',
    name: 'Pain au Chocolat',
    category: 'bakery',
    price: 4.5,
    description:
      'Flaky croissant dough wrapped around two batons of 70% dark Valrhona chocolate.',
    image: IMAGES.bakeryButterCroissants,
    isPopular: false,
    calories: 320,
    dietary: 'Baked daily',
  },
  {
    id: 'house-roast-beans',
    name: 'Signature House Blend (12 oz)',
    category: 'beans',
    price: 18.0,
    description:
      'Small-batch medium roast from Colombia and Guatemala with cocoa, toasted almond, and caramel notes.',
    image: IMAGES.burlapSackRoastedBeans,
    isPopular: true,
    calories: 0,
    dietary: 'Whole bean',
  },
  {
    id: 'single-origin-ethiopia',
    name: 'Ethiopia Yirgacheffe (12 oz)',
    category: 'beans',
    price: 21.5,
    description:
      'Washed high-altitude lot roasted light-medium for pour-over clarity and crisp citrus sweetness.',
    image: IMAGES.coffeeRoasterDrum,
    isPopular: false,
    calories: 0,
    dietary: 'Single origin',
  },
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'sarah-mitchell',
    name: 'Sarah Mitchell',
    role: 'Regular Customer',
    quote: 'CoffeeShop.com has the best coffee in town! Highly recommended.',
    rating: 5,
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'david-johnson',
    name: 'David Johnson',
    role: 'Regular Customer',
    quote: 'Amazing taste and super friendly staff. Love this place!',
    rating: 5,
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'emily-carter',
    name: 'Emily Carter',
    role: 'Regular Customer',
    quote: 'A perfect spot to relax and enjoy coffee. The vibe is unmatched.',
    rating: 5,
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  },
];

// Live Order Event Bus for real-time local component updates
const orderEventBus = typeof window !== 'undefined' ? new EventTarget() : null;
const activeSimulations = new Map<string, number>();

const DELIVERY_SEQUENCE: OrderStatus[] = [
  'confirmed',
  'brewing',
  'quality_check',
  'out_for_delivery',
  'delivered',
];

const PICKUP_SEQUENCE: OrderStatus[] = ['confirmed', 'brewing', 'quality_check', 'ready'];

const STATUS_META: Record<
  OrderStatus,
  { title: string; description: string; etaMinutes: number; progress: number }
> = {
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

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Timestamp)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function toIsoString(val: unknown, fallback = new Date().toISOString()): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return fallback;
}

function normalizeFirestoreOrder(raw: Record<string, unknown>): Order {
  const status = (raw.status as OrderStatus) || 'confirmed';
  const meta = STATUS_META[status] || STATUS_META.confirmed;
  const createdAt = toIsoString(raw.createdAt);
  const updatedAt = raw.updatedAt ? toIsoString(raw.updatedAt, createdAt) : createdAt;

  const history =
    Array.isArray(raw.statusHistory) && raw.statusHistory.length > 0
      ? (raw.statusHistory as OrderStatusEvent[])
      : [
          {
            status,
            title: meta.title,
            description: meta.description,
            timestamp: createdAt,
          },
        ];

  return {
    ...(raw as unknown as Order),
    createdAt,
    updatedAt,
    estimatedArrivalAt:
      typeof raw.estimatedArrivalAt === 'string'
        ? raw.estimatedArrivalAt
        : new Date(Date.now() + meta.etaMinutes * 60000).toISOString(),
    status,
    statusHistory: history,
  };
}

function sanitizeCustomer(customer: OrderCustomerDetails): OrderCustomerDetails {
  const sanitized: OrderCustomerDetails = {
    fullName: customer.fullName.trim().slice(0, 100),
    phoneNumber: customer.phoneNumber.trim().slice(0, 24),
    deliveryType: customer.deliveryType,
    paymentMethod: customer.paymentMethod,
  };

  if (customer.email && customer.email.trim()) {
    sanitized.email = customer.email.trim().slice(0, 180);
  }
  if (customer.deliveryType === 'delivery' && customer.deliveryAddress?.trim()) {
    sanitized.deliveryAddress = customer.deliveryAddress.trim().slice(0, 300);
  }
  if (customer.instructions?.trim()) {
    sanitized.instructions = customer.instructions.trim().slice(0, 300);
  }

  return sanitized;
}

function buildCourier(deliveryType: 'delivery' | 'pickup', current: OrderCourier | undefined, meta: { etaMinutes: number; progress: number }): OrderCourier | undefined {
  if (deliveryType !== 'delivery') return undefined;
  return {
    name: (current?.name || 'Mateo Rivera').slice(0, 80),
    vehicle: (current?.vehicle || 'Thermal E-Bike #14').slice(0, 80),
    phone: (current?.phone || '+1 (555) 892-4410').slice(0, 24),
    etaMinutes: meta.etaMinutes,
    progressPercent: meta.progress,
  };
}

function readStoredOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '[]') as Order[];
    return raw.map((o) => normalizeFirestoreOrder(o as unknown as Record<string, unknown>));
  } catch {
    return [];
  }
}

export function writeStoredOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders.slice(0, 30)));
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

function scheduleNextSimulation(orderId: string, delayMs = 6500) {
  if (typeof window === 'undefined') return;
  if (activeSimulations.has(orderId)) return;

  const timer = window.setTimeout(async () => {
    activeSimulations.delete(orderId);
    const updated = await coffeeApi.advanceOrderStatus(orderId).catch(() => null);
    if (updated && getNextStatus(updated)) {
      scheduleNextSimulation(orderId, 6500);
    }
  }, delayMs);

  activeSimulations.set(orderId, timer);
}

// Clean API & Firestore Persistence Service
export const coffeeApi = {
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  },

  async getMenu(): Promise<MenuItem[]> {
    return INITIAL_MENU;
  },

  // Submit new customer order to Firestore (when verified user signed in) + local offline cache
  async placeOrder(
    orderPayload: Omit<
      Order,
      'id' | 'userId' | 'orderNumber' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory' | 'estimatedArrivalAt' | 'courier'
    >
  ): Promise<Order> {
    const now = new Date();
    const initialMeta = STATUS_META.confirmed;
    const customer = sanitizeCustomer(orderPayload.customer);
    const boundedItems = stripUndefined(orderPayload.items.slice(0, 25));
    const currentUser = auth.currentUser;
    const isVerifiedUser = Boolean(currentUser && currentUser.emailVerified);

    const orderId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const orderNumber = `#CS-${Math.floor(1000 + Math.random() * 9000)}`;
    const estimatedArrivalAt = new Date(now.getTime() + initialMeta.etaMinutes * 60000).toISOString();
    const initialHistory: OrderStatusEvent[] = [
      {
        status: 'confirmed',
        title: initialMeta.title,
        description: initialMeta.description,
        timestamp: now.toISOString(),
      },
    ];
    const courier = buildCourier(customer.deliveryType, undefined, initialMeta);

    const newOrder: Order = {
      id: orderId,
      ...(isVerifiedUser && currentUser ? { userId: currentUser.uid } : {}),
      orderNumber,
      items: boundedItems,
      customer,
      subtotal: orderPayload.subtotal,
      ...(orderPayload.discount !== undefined ? { discount: orderPayload.discount } : {}),
      ...(orderPayload.promoCode ? { promoCode: orderPayload.promoCode.slice(0, 24) } : {}),
      tax: orderPayload.tax,
      deliveryFee: orderPayload.deliveryFee,
      tip: orderPayload.tip,
      total: orderPayload.total,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      estimatedArrivalAt,
      status: 'confirmed',
      statusHistory: initialHistory,
      ...(courier ? { courier } : {}),
    };

    if (isVerifiedUser && currentUser) {
      const path = `orders/${orderId}`;
      const firestorePayload = {
        id: orderId,
        userId: currentUser.uid,
        orderNumber,
        items: boundedItems,
        customer,
        subtotal: orderPayload.subtotal,
        ...(orderPayload.discount !== undefined ? { discount: orderPayload.discount } : {}),
        ...(orderPayload.promoCode ? { promoCode: orderPayload.promoCode.slice(0, 24) } : {}),
        tax: orderPayload.tax,
        deliveryFee: orderPayload.deliveryFee,
        tip: orderPayload.tip,
        total: orderPayload.total,
        status: 'confirmed',
        statusHistory: initialHistory,
        ...(courier ? { courier } : {}),
        estimatedArrivalAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'orders', orderId), firestorePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const stored = readStoredOrders();
    stored.unshift(newOrder);
    writeStoredOrders(stored);
    emitOrderUpdate(newOrder);
    scheduleNextSimulation(newOrder.id, 5500);

    return newOrder;
  },

  // Fetch orders for signed-in user from Firestore (bounded) or local fallback
  async getOrders(): Promise<Order[]> {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const path = 'orders';
      try {
        const q = query(
          collection(db, path),
          where('userId', '==', currentUser.uid),
          limit(25)
        );
        const snap = await getDocs(q);
        const cloudOrders = snap.docs
          .map((d) => normalizeFirestoreOrder(d.data() as Record<string, unknown>))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        if (cloudOrders.length > 0) {
          writeStoredOrders(cloudOrders);
        }
        return cloudOrders;
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }

    return readStoredOrders();
  },

  // Subscribe to real-time Firestore collection updates for the authenticated user's orders
  subscribeToUserOrders(
    userId: string,
    onOrders: (orders: Order[]) => void
  ): () => void {
    const path = 'orders';
    const liveQuery = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(25)
    );

    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const orders = snapshot.docs
          .map((d) => normalizeFirestoreOrder(d.data() as Record<string, unknown>))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        writeStoredOrders(orders);
        onOrders(orders);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  },

  // Lookup order by order number (e.g. #CS-1234 or 1234) or id
  async getOrderByNumber(queryText: string): Promise<Order | null> {
    const clean = queryText.trim().toUpperCase().replace(/^#/, '');
    if (!clean) return null;

    const orders = await this.getOrders();
    return (
      orders.find(
        (o) =>
          o.id.toUpperCase() === clean ||
          o.orderNumber.toUpperCase().replace(/^#/, '') === clean ||
          o.orderNumber.toUpperCase().replace(/^#CS-/, '') === clean
      ) || null
    );
  },

  // Advance order to next sequential status stage in Firestore (if cloud-backed) and local cache
  async advanceOrderStatus(orderId: string): Promise<Order | null> {
    const existingTimer = activeSimulations.get(orderId);
    if (existingTimer && typeof window !== 'undefined') {
      window.clearTimeout(existingTimer);
      activeSimulations.delete(orderId);
    }

    const orders = readStoredOrders();
    let idx = orders.findIndex((o) => o.id === orderId);
    let current: Order | undefined = idx !== -1 ? orders[idx] : undefined;

    const currentUser = auth.currentUser;
    if (!current && currentUser) {
      const path = `orders/${orderId}`;
      try {
        const snap = await getDoc(doc(db, 'orders', orderId));
        if (snap.exists()) {
          current = normalizeFirestoreOrder(snap.data() as Record<string, unknown>);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }

    if (!current) return null;

    const nextStatus = getNextStatus(current);
    if (!nextStatus || current.statusHistory.length >= 10) return current;

    const meta = STATUS_META[nextStatus];
    const nextEvent: OrderStatusEvent = {
      status: nextStatus,
      title: meta.title,
      description: meta.description,
      timestamp: new Date().toISOString(),
    };
    const nextEstimatedArrivalAt = new Date(Date.now() + meta.etaMinutes * 60000).toISOString();
    const nextHistory = [...current.statusHistory, nextEvent];
    const nextCourier = buildCourier(current.customer.deliveryType, current.courier, meta);

    if (
      currentUser &&
      currentUser.emailVerified &&
      current.userId === currentUser.uid
    ) {
      const path = `orders/${orderId}`;
      const updatePayload: Record<string, unknown> = {
        status: nextStatus,
        statusHistory: nextHistory,
        estimatedArrivalAt: nextEstimatedArrivalAt,
        updatedAt: serverTimestamp(),
      };
      if (nextCourier) {
        updatePayload.courier = nextCourier;
      }

      try {
        await updateDoc(doc(db, 'orders', orderId), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    const updatedOrder: Order = {
      ...current,
      status: nextStatus,
      estimatedArrivalAt: nextEstimatedArrivalAt,
      updatedAt: new Date().toISOString(),
      statusHistory: nextHistory,
      ...(nextCourier ? { courier: nextCourier } : {}),
    };

    if (idx !== -1) {
      orders[idx] = updatedOrder;
    } else {
      orders.unshift(updatedOrder);
    }
    writeStoredOrders(orders);
    emitOrderUpdate(updatedOrder);

    if (getNextStatus(updatedOrder)) {
      scheduleNextSimulation(updatedOrder.id, 6500);
    }

    return updatedOrder;
  },

  // Subscribe to real-time updates for a specific order
  subscribeToOrderStatus(orderId: string, onUpdate: (order: Order) => void): () => void {
    const existing = readStoredOrders().find((o) => o.id === orderId);
    if (existing && getNextStatus(existing)) {
      scheduleNextSimulation(orderId, 5500);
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

  // Book a table reservation in Firestore (when signed in) + local fallback
  async bookTable(
    bookingPayload: Omit<TableBooking, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>
  ): Promise<TableBooking> {
    const currentUser = auth.currentUser;
    const isVerifiedUser = Boolean(currentUser && currentUser.emailVerified);
    const id = `tbl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const nowIso = new Date().toISOString();

    const cleanName = bookingPayload.name.trim().slice(0, 100);
    const cleanPhone = bookingPayload.phone.trim().slice(0, 24);
    const cleanEmail = bookingPayload.email.trim().slice(0, 180);
    const cleanGuests = Math.min(12, Math.max(1, Math.round(bookingPayload.guests)));
    const cleanDate = bookingPayload.date.trim().slice(0, 20);
    const cleanTime = bookingPayload.time.trim().slice(0, 20);
    const cleanNotes = bookingPayload.notes?.trim()
      ? bookingPayload.notes.trim().slice(0, 300)
      : undefined;

    const newBooking: TableBooking = {
      id,
      ...(isVerifiedUser && currentUser ? { userId: currentUser.uid } : {}),
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      guests: cleanGuests,
      date: cleanDate,
      time: cleanTime,
      ...(cleanNotes ? { notes: cleanNotes } : {}),
      status: 'confirmed',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (isVerifiedUser && currentUser) {
      const path = `bookings/${id}`;
      try {
        await setDoc(doc(db, 'bookings', id), {
          id,
          userId: currentUser.uid,
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          guests: cleanGuests,
          date: cleanDate,
          time: cleanTime,
          ...(cleanNotes ? { notes: cleanNotes } : {}),
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_BOOKINGS_KEY) || '[]');
        stored.unshift(newBooking);
        localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(stored.slice(0, 25)));
      } catch (err) {
        console.error('Failed to persist booking locally', err);
      }
    }

    return newBooking;
  },

  async getTestimonials(): Promise<Testimonial[]> {
    return INITIAL_TESTIMONIALS;
  },

  // Submit a contact page inquiry to Firestore (when signed in) + local fallback
  async submitContactMessage(
    payload: Omit<ContactMessage, 'id' | 'userId' | 'createdAt'>
  ): Promise<ContactMessage> {
    const currentUser = auth.currentUser;
    const isVerifiedUser = Boolean(currentUser && currentUser.emailVerified);
    const id = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const cleanName = payload.name.trim().slice(0, 100);
    const cleanEmail = payload.email.trim().slice(0, 180);
    const cleanPhone = payload.phone?.trim() ? payload.phone.trim().slice(0, 24) : undefined;
    const cleanSubject = payload.subject.trim().slice(0, 120);
    const cleanMessage = payload.message.trim().slice(0, 1500);

    const newMessage: ContactMessage = {
      id,
      ...(isVerifiedUser && currentUser ? { userId: currentUser.uid } : {}),
      name: cleanName,
      email: cleanEmail,
      ...(cleanPhone ? { phone: cleanPhone } : {}),
      subject: cleanSubject,
      message: cleanMessage,
      createdAt: nowIso,
    };

    if (isVerifiedUser && currentUser) {
      const path = `contactMessages/${id}`;
      try {
        await setDoc(doc(db, 'contactMessages', id), {
          id,
          userId: currentUser.uid,
          name: cleanName,
          email: cleanEmail,
          ...(cleanPhone ? { phone: cleanPhone } : {}),
          subject: cleanSubject,
          message: cleanMessage,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_CONTACT_KEY) || '[]');
        stored.unshift(newMessage);
        localStorage.setItem(STORAGE_CONTACT_KEY, JSON.stringify(stored.slice(0, 25)));
      } catch (err) {
        console.error('Failed to persist contact message locally', err);
      }
    }

    return newMessage;
  },
};
