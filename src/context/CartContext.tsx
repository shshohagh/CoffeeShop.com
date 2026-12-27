import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CartItem, CartItemOption, MenuItem, Order } from '../types';
import { coffeeApi } from '../services/apiClient';
import { useFirebase } from './FirebaseContext';

interface CartContextType {
  items: CartItem[];
  addToCart: (item: MenuItem, options?: Partial<CartItemOption>, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  customizingItem: MenuItem | null;
  openCustomizer: (item: MenuItem) => void;
  closeCustomizer: () => void;
  isTableBookingOpen: boolean;
  openTableBooking: () => void;
  closeTableBooking: () => void;
  isVideoModalOpen: boolean;
  openVideoModal: () => void;
  closeVideoModal: () => void;
  isFullMenuModalOpen: boolean;
  openFullMenuModal: () => void;
  closeFullMenuModal: () => void;
  activeOrder: Order | null;
  recentOrders: Order[];
  setActiveOrder: (order: Order | null) => void;
  refreshOrders: () => Promise<void>;
  isOrderTrackerOpen: boolean;
  openOrderTracker: (order?: Order) => void;
  closeOrderTracker: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'coffeeshop_cart_items_v1';

const DEFAULT_OPTIONS: CartItemOption = {
  size: 'Medium',
  milk: 'Whole Milk',
  sweetness: '50%',
  extraShot: false,
  whippedCream: false,
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady } = useFirebase();
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isTableBookingOpen, setIsTableBookingOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isFullMenuModalOpen, setIsFullMenuModalOpen] = useState(false);

  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrderState] = useState<Order | null>(null);
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);

  const refreshOrders = useCallback(async () => {
    if (!authReady) return;
    const orders = await coffeeApi.getOrders();
    setRecentOrders(orders);
    setActiveOrderState((prev) => {
      if (prev) {
        const matched = orders.find((o) => o.id === prev.id);
        if (matched) return matched;
      }
      return orders[0] || null;
    });
  }, [authReady]);

  // Gate Firestore onSnapshot on authReady + verified user; fallback to local cache otherwise
  const userId = user?.uid;
  const emailVerified = Boolean(user?.emailVerified);
  useEffect(() => {
    if (!authReady) return;
    if (userId && emailVerified) {
      const unsubscribe = coffeeApi.subscribeToUserOrders(userId, (cloudOrders) => {
        setRecentOrders(cloudOrders);
        setActiveOrderState((prev) => {
          if (prev) {
            const matched = cloudOrders.find((o) => o.id === prev.id);
            if (matched) return matched;
          }
          return cloudOrders[0] || null;
        });
      });
      return unsubscribe;
    }

    void refreshOrders();
  }, [authReady, userId, emailVerified, refreshOrders]);

  // Subscribe to real-time updates for activeOrder
  useEffect(() => {
    if (!activeOrder?.id) return;
    const unsubscribe = coffeeApi.subscribeToOrderStatus(activeOrder.id, (updatedOrder) => {
      setActiveOrderState(updatedOrder);
      setRecentOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
    });
    return unsubscribe;
  }, [activeOrder?.id]);

  const setActiveOrder = useCallback((order: Order | null) => {
    setActiveOrderState(order);
    if (order) {
      setRecentOrders((prev) => {
        const exists = prev.some((o) => o.id === order.id);
        return exists
          ? prev.map((o) => (o.id === order.id ? order : o))
          : [order, ...prev];
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items]);

  const addToCart = (
    menuItem: MenuItem,
    optionsPartial?: Partial<CartItemOption>,
    quantity: number = 1
  ) => {
    const finalOptions: CartItemOption = {
      ...DEFAULT_OPTIONS,
      ...optionsPartial,
    };

    // Calculate options adjustments
    let unitPrice = menuItem.price;
    if (finalOptions.size === 'Large') unitPrice += 0.8;
    if (finalOptions.size === 'Small') unitPrice -= 0.4;
    if (finalOptions.extraShot) unitPrice += 1.0;
    if (finalOptions.milk === 'Oat Milk' || finalOptions.milk === 'Almond Milk') unitPrice += 0.6;

    // Create unique key based on item id and options signature
    const optionsSignature = `${menuItem.id}-${finalOptions.size}-${finalOptions.milk}-${finalOptions.sweetness}-${finalOptions.extraShot}-${finalOptions.whippedCream}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === optionsSignature);
      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        const newQty = existing.quantity + quantity;
        updated[existingIndex] = {
          ...existing,
          quantity: newQty,
          totalPrice: parseFloat((existing.unitPrice * newQty).toFixed(2)),
        };
        return updated;
      }

      return [
        ...prev,
        {
          id: optionsSignature,
          menuItem,
          options: finalOptions,
          quantity,
          unitPrice: parseFloat(unitPrice.toFixed(2)),
          totalPrice: parseFloat((unitPrice * quantity).toFixed(2)),
        },
      ];
    });

    // Auto open cart drawer to provide direct feedback
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === cartItemId
          ? {
              ...item,
              quantity,
              totalPrice: parseFloat((item.unitPrice * quantity).toFixed(2)),
            }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const openOrderTracker = useCallback(
    (order?: Order) => {
      if (order) {
        setActiveOrder(order);
      } else {
        refreshOrders();
      }
      setIsOrderTrackerOpen(true);
    },
    [setActiveOrder, refreshOrders]
  );

  const subtotal = parseFloat(
    items.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2)
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        itemCount,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        customizingItem,
        openCustomizer: (item) => setCustomizingItem(item),
        closeCustomizer: () => setCustomizingItem(null),
        isTableBookingOpen,
        openTableBooking: () => setIsTableBookingOpen(true),
        closeTableBooking: () => setIsTableBookingOpen(false),
        isVideoModalOpen,
        openVideoModal: () => setIsVideoModalOpen(true),
        closeVideoModal: () => setIsVideoModalOpen(false),
        isFullMenuModalOpen,
        openFullMenuModal: () => setIsFullMenuModalOpen(true),
        closeFullMenuModal: () => setIsFullMenuModalOpen(false),
        activeOrder,
        recentOrders,
        setActiveOrder,
        refreshOrders,
        isOrderTrackerOpen,
        openOrderTracker,
        closeOrderTracker: () => setIsOrderTrackerOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
