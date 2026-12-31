export type CategoryId =
  | 'outerwear'
  | 'shirts'
  | 'trousers'
  | 'dresses'
  | 'accessories';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
  imageAlt: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategoryId;
  price: number;
  originalPrice?: number;
  description: string;
  fabric: string;
  care: string;
  fit: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  imageScale?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  sizes: string[];
  colors: ColorOption[];
  featured?: boolean;
  tag?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'upi' | 'card';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  imagePosition?: string;
  price: number;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface Order {
  id: string;
  userId?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentNote: string;
  address: ShippingAddress;
  createdAt: string;
  estimatedDelivery: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  passDigest: string;
  createdAt: string;
}

export interface ActiveSession {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
}

export type PageName =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'admin';

export interface RouteState {
  page: PageName;
  productId?: string;
  category?: CategoryId | 'all';
  query?: string;
  orderId?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
