import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  COUPONS,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  STANDARD_SHIPPING_FEE,
} from '../data/seedData';
import {
  ActiveSession,
  CartItem,
  CategoryId,
  DemoUser,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductReview,
  RouteState,
  ShippingAddress,
  ToastMessage,
} from '../types/store';
import {
  computeDemoDigest,
  generateId,
  generateOrderId,
  getEstimatedDelivery,
  safeStorageGet,
  safeStorageSet,
} from '../utils/format';

const KEYS = {
  products: 'kl_products_v1',
  cart: 'kl_cart_v1',
  wishlist: 'kl_wishlist_v1',
  orders: 'kl_orders_v1',
  users: 'kl_users_v1',
  session: 'kl_session_v1',
  coupon: 'kl_coupon_v1',
};

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === '/') return { page: 'home' };

  const [pathPart, queryPart] = hash.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  switch (segments[0]) {
    case 'shop':
      return {
        page: 'shop',
        category: (params.get('category') as CategoryId | 'all') || 'all',
        query: params.get('q') || '',
      };
    case 'product':
      return {
        page: 'product',
        productId: segments[1],
      };
    case 'cart':
      return { page: 'cart' };
    case 'checkout':
      return {
        page: 'checkout',
        orderId: params.get('order') || undefined,
      };
    case 'account':
      return { page: 'account' };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

function buildHash(route: RouteState): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop': {
      const p = new URLSearchParams();
      if (route.category && route.category !== 'all') p.set('category', route.category);
      if (route.query) p.set('q', route.query);
      const qs = p.toString();
      return qs ? `#/shop?${qs}` : '#/shop';
    }
    case 'product':
      return `#/product/${route.productId || ''}`;
    case 'cart':
      return '#/cart';
    case 'checkout':
      return route.orderId ? `#/checkout?order=${encodeURIComponent(route.orderId)}` : '#/checkout';
    case 'account':
      return '#/account';
    case 'admin':
      return '#/admin';
  }
}

interface CartTotals {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  itemCount: number;
}

interface StoreContextValue {
  route: RouteState;
  navigate: (next: RouteState) => void;
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  session: ActiveSession | null;
  appliedCoupon: string | null;
  cartTotals: CartTotals;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  addToCart: (productId: string, size: string, color: string, quantity?: number) => boolean;
  updateCartQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  placeOrder: (payload: {
    address: ShippingAddress;
    paymentMethod: PaymentMethod;
    paymentNote: string;
  }) => { ok: boolean; order?: Order; message?: string };
  addProductReview: (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date' | 'verified'>
  ) => void;
  addProduct: (input: Omit<Product, 'id' | 'reviews' | 'rating' | 'reviewCount' | 'createdAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  signUpDemo: (name: string, email: string, passphrase: string) => Promise<{ ok: boolean; message: string }>;
  loginDemo: (email: string, passphrase: string) => Promise<{ ok: boolean; message: string }>;
  logoutDemo: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteState>(() => parseHash());
  const [products, setProducts] = useState<Product[]>(() =>
    safeStorageGet<Product[]>(KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => safeStorageGet<CartItem[]>(KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    safeStorageGet<string[]>(KEYS.wishlist, ['prod-01', 'prod-13'])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    safeStorageGet<Order[]>(KEYS.orders, INITIAL_ORDERS)
  );
  const [users, setUsers] = useState<DemoUser[]>(() =>
    safeStorageGet<DemoUser[]>(KEYS.users, [])
  );
  const [session, setSession] = useState<ActiveSession | null>(() =>
    safeStorageGet<ActiveSession | null>(KEYS.session, null)
  );
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(() =>
    safeStorageGet<string | null>(KEYS.coupon, null)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    safeStorageSet(KEYS.products, products);
  }, [products]);

  useEffect(() => {
    safeStorageSet(KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    safeStorageSet(KEYS.wishlist, wishlist);
  }, [wishlist]);

  useEffect(() => {
    safeStorageSet(KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    safeStorageSet(KEYS.users, users);
  }, [users]);

  useEffect(() => {
    safeStorageSet(KEYS.session, session);
  }, [session]);

  useEffect(() => {
    safeStorageSet(KEYS.coupon, appliedCoupon);
  }, [appliedCoupon]);

  // Listen to browser hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3400);
    },
    [dismissToast]
  );

  const navigate = useCallback((next: RouteState) => {
    const targetHash = buildHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const cartTotals = useMemo<CartTotals>(() => {
    let subtotal = 0;
    let itemCount = 0;

    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        subtotal += prod.price * item.quantity;
        itemCount += item.quantity;
      }
    }

    let discount = 0;
    if (appliedCoupon && subtotal > 0) {
      const found = COUPONS.find((c) => c.code === appliedCoupon);
      if (found && subtotal >= found.minSubtotal) {
        if (found.type === 'percent') {
          discount = Math.round((subtotal * found.value) / 100);
          if (found.maxDiscount) {
            discount = Math.min(discount, found.maxDiscount);
          }
        } else {
          discount = found.value;
        }
        discount = Math.min(discount, subtotal);
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shippingFee =
      itemCount === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
    const total = discountedSubtotal + shippingFee;

    return { subtotal, discount, shippingFee, total, itemCount };
  }, [cart, products, appliedCoupon]);

  const addToCart = useCallback(
    (productId: string, size: string, color: string, quantity = 1): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        showToast('Product is no longer available.', 'error');
        return false;
      }
      if (product.stock <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return false;
      }

      const existing = cart.find(
        (c) => c.productId === productId && c.selectedSize === size && c.selectedColor === color
      );
      const nextQty = (existing?.quantity || 0) + quantity;
      if (nextQty > product.stock) {
        showToast(`Only ${product.stock} in stock for ${product.name}.`, 'info');
        setCart((prev) =>
          existing
            ? prev.map((c) =>
                c.productId === productId && c.selectedSize === size && c.selectedColor === color
                  ? { ...c, quantity: product.stock }
                  : c
              )
            : [...prev, { productId, selectedSize: size, selectedColor: color, quantity: product.stock }]
        );
        return true;
      }

      setCart((prev) =>
        existing
          ? prev.map((c) =>
              c.productId === productId && c.selectedSize === size && c.selectedColor === color
                ? { ...c, quantity: nextQty }
                : c
            )
          : [...prev, { productId, selectedSize: size, selectedColor: color, quantity }]
      );
      showToast(`Added ${product.name} to cart.`);
      return true;
    },
    [products, cart, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (c) =>
              !(c.productId === productId && c.selectedSize === size && c.selectedColor === color)
          )
        );
        return;
      }
      const capped = product ? Math.min(quantity, product.stock) : quantity;
      if (product && quantity > product.stock) {
        showToast(`Maximum ${product.stock} available in stock.`, 'info');
      }
      setCart((prev) =>
        prev.map((c) =>
          c.productId === productId && c.selectedSize === size && c.selectedColor === color
            ? { ...c, quantity: Math.max(1, capped) }
            : c
        )
      );
    },
    [products, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string, size: string, color: string) => {
      setCart((prev) =>
        prev.filter(
          (c) =>
            !(c.productId === productId && c.selectedSize === size && c.selectedColor === color)
        )
      );
      showToast('Item removed from cart.', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(
            product ? `Removed ${product.name} from wishlist.` : 'Removed from wishlist.',
            'info'
          );
          return prev.filter((id) => id !== productId);
        }
        showToast(product ? `Saved ${product.name} to wishlist.` : 'Saved to wishlist.');
        return [...prev, productId];
      });
    },
    [products, showToast]
  );

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        return { ok: false, message: 'Please enter a coupon code.' };
      }
      const coupon = COUPONS.find((c) => c.code === code);
      if (!coupon) {
        return { ok: false, message: `Code "${code}" is not valid. Try KORA10 or FIRST500.` };
      }
      if (cartTotals.subtotal < coupon.minSubtotal) {
        return {
          ok: false,
          message: `${coupon.code} requires a minimum subtotal of ₹${coupon.minSubtotal.toLocaleString('en-IN')}.`,
        };
      }
      setAppliedCoupon(coupon.code);
      showToast(`Coupon ${coupon.code} applied.`);
      return { ok: true, message: `${coupon.code} applied successfully.` };
    },
    [cartTotals.subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed.', 'info');
  }, [showToast]);

  const placeOrder = useCallback(
    (payload: {
      address: ShippingAddress;
      paymentMethod: PaymentMethod;
      paymentNote: string;
    }) => {
      if (cart.length === 0) {
        return { ok: false, message: 'Your cart is empty.' };
      }

      const items = cart
        .map((c) => {
          const p = products.find((prod) => prod.id === c.productId);
          if (!p) return null;
          return {
            productId: p.id,
            name: p.name,
            image: p.image,
            imagePosition: p.imagePosition,
            price: p.price,
            quantity: c.quantity,
            selectedSize: c.selectedSize,
            selectedColor: c.selectedColor,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (items.length === 0) {
        return { ok: false, message: 'Unable to locate items in cart.' };
      }

      const orderId = generateOrderId();
      const newOrder: Order = {
        id: orderId,
        userId: session?.id,
        items,
        subtotal: cartTotals.subtotal,
        discount: cartTotals.discount,
        couponCode: cartTotals.discount > 0 && appliedCoupon ? appliedCoupon : undefined,
        shippingFee: cartTotals.shippingFee,
        total: cartTotals.total,
        status: 'Placed',
        paymentMethod: payload.paymentMethod,
        paymentNote: payload.paymentNote,
        address: payload.address,
        createdAt: new Date().toISOString(),
        estimatedDelivery: getEstimatedDelivery(5),
      };

      // Decrement stock cleanly
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = items
            .filter((it) => it.productId === prod.id)
            .reduce((sum, it) => sum + it.quantity, 0);
          if (orderedQty === 0) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - orderedQty) };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setAppliedCoupon(null);
      showToast(`Order ${orderId} confirmed.`);
      return { ok: true, order: newOrder };
    },
    [cart, products, session, cartTotals, appliedCoupon, showToast]
  );

  const addProductReview = useCallback(
    (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => {
      const newReview: ProductReview = {
        ...review,
        id: generateId('rev'),
        date: new Date().toISOString().slice(0, 10),
        verified: true,
      };
      setProducts((prev) =>
        prev.map((prod) => {
          if (prod.id !== productId) return prod;
          const updatedReviews = [newReview, ...prod.reviews];
          const avg =
            updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length;
          return {
            ...prod,
            reviews: updatedReviews,
            reviewCount: updatedReviews.length,
            rating: Math.round(avg * 10) / 10,
          };
        })
      );
      showToast('Thank you! Your review has been posted.');
    },
    [showToast]
  );

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'reviews' | 'rating' | 'reviewCount' | 'createdAt'>) => {
      const newProduct: Product = {
        ...input,
        id: generateId('prod'),
        reviews: [],
        rating: 0,
        reviewCount: 0,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`Added "${newProduct.name}" to catalog.`);
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((prod) => (prod.id === id ? { ...prod, ...updates } : prod))
      );
      showToast('Product updated.');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((prod) => prod.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      setWishlist((prev) => prev.filter((w) => w !== id));
      showToast(target ? `Deleted "${target.name}".` : 'Product deleted.', 'info');
    },
    [products, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status } : order))
      );
      showToast(`Order ${orderId} marked as ${status}.`);
    },
    [showToast]
  );

  const signUpDemo = useCallback(
    async (name: string, email: string, passphrase: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      if (!cleanName || cleanName.length < 2) {
        return { ok: false, message: 'Please enter your full name.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      if (passphrase.length < 6) {
        return { ok: false, message: 'Please choose at least 6 characters.' };
      }
      if (users.some((u) => u.email === cleanEmail)) {
        return { ok: false, message: 'An account with this email already exists. Please log in.' };
      }

      const id = generateId('usr');
      const passDigest = await computeDemoDigest(passphrase, cleanEmail);
      const createdAt = new Date().toISOString();
      const newUser: DemoUser = { id, name: cleanName, email: cleanEmail, passDigest, createdAt };
      setUsers((prev) => [...prev, newUser]);
      setSession({ id, name: cleanName, email: cleanEmail, createdAt });
      showToast(`Welcome to Kora & Loom, ${cleanName}.`);
      return { ok: true, message: 'Account created.' };
    },
    [users, showToast]
  );

  const loginDemo = useCallback(
    async (email: string, passphrase: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const found = users.find((u) => u.email === cleanEmail);
      if (!found) {
        return { ok: false, message: 'No demo account found for this email. Try Sign Up.' };
      }
      const passDigest = await computeDemoDigest(passphrase, cleanEmail);
      if (passDigest !== found.passDigest) {
        return { ok: false, message: 'Incorrect password for this demo account.' };
      }
      setSession({
        id: found.id,
        name: found.name,
        email: found.email,
        createdAt: found.createdAt,
      });
      showToast(`Welcome back, ${found.name}.`);
      return { ok: true, message: 'Logged in.' };
    },
    [users, showToast]
  );

  const logoutDemo = useCallback(() => {
    setSession(null);
    showToast('Signed out of demo account.', 'info');
  }, [showToast]);

  const value: StoreContextValue = {
    route,
    navigate,
    products,
    cart,
    wishlist,
    orders,
    session,
    appliedCoupon,
    cartTotals,
    toasts,
    dismissToast,
    showToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    placeOrder,
    addProductReview,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    signUpDemo,
    loginDemo,
    logoutDemo,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
