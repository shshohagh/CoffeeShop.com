export interface MenuItem {
  id: string;
  name: string;
  category: 'hot' | 'iced' | 'espresso' | 'specials' | 'bakery';
  price: number;
  description: string;
  image: string;
  rating?: number;
  calories?: number;
  isPopular?: boolean;
}

export type MilkType = 'Whole Milk' | 'Oat Milk' | 'Almond Milk' | 'Skim Milk' | 'None';
export type CupSize = 'Small' | 'Medium' | 'Large';
export type SweetnessLevel = '0%' | '50%' | '100%';

export interface CartItemOption {
  size: CupSize;
  milk: MilkType;
  sweetness: SweetnessLevel;
  extraShot: boolean;
  whippedCream: boolean;
}

export interface CartItem {
  id: string; // unique cart item id
  menuItem: MenuItem;
  options: CartItemOption;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderCustomerDetails {
  fullName: string;
  phoneNumber: string;
  email?: string;
  deliveryType: 'delivery' | 'pickup';
  deliveryAddress?: string;
  instructions?: string;
  paymentMethod: 'card' | 'apple_pay' | 'cod';
}

export type OrderStatus =
  | 'confirmed'
  | 'brewing'
  | 'quality_check'
  | 'out_for_delivery'
  | 'ready'
  | 'delivered';

export interface OrderStatusEvent {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
}

export interface OrderCourier {
  name: string;
  vehicle: string;
  phone: string;
  etaMinutes: number;
  progressPercent: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: CartItem[];
  customer: OrderCustomerDetails;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  tip: number;
  total: number;
  createdAt: string;
  estimatedArrivalAt: string;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  courier?: OrderCourier;
}

export interface TableBooking {
  id: string;
  name: string;
  phone: string;
  email: string;
  guests: number;
  date: string;
  time: string;
  notes?: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatar: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}
