# Kora & Loom — Contemporary Clothing Storefront

A responsive online clothing storefront built with **React**, **TypeScript**, and **Tailwind CSS**, styled with a forest pine (`#1B4332`) accent palette, Playfair Display headings, and Plus Jakarta Sans UI typography.

All catalog data, cart items, wishlist entries, demo accounts, and orders persist across page refreshes using `localStorage`.

## Features

1. **Home** — Editorial hero banner, 5 category cards, featured collection grid, copyable seasonal offer codes, newsletter signup, and footer.
2. **Product Listing (`Shop`)** — Live search by name, SKU, fabric, or category; filters for category, price range, minimum rating, and stock availability; sorting by Featured, Price (Low–High / High–Low), Highest Rated, and Newest; responsive mobile filter drawer.
3. **Product Details** — Multi-angle image gallery, price & savings display, stock status, colour & size selectors, quantity stepper, **Add to Cart**, **Buy Now**, wishlist toggle, fabric/care metadata, customer reviews with a working **Write a Review** form, and related products.
4. **Shopping Cart** — Stock-aware quantity updates, item removal, move to wishlist, free-shipping threshold tracker (free above ₹2,999), coupon validation (`KORA10`, `FIRST500`, `FESTIVE15`), and full ₹ price summary.
5. **Checkout** — Validated Indian shipping address form (10-digit mobile, email, state dropdown, 6-digit PIN), simulated payment selector (**Cash on Delivery**, **UPI (Simulated)**, **Card (Simulated)** — no real card or UPI details are collected or stored), itemized order summary, and confirmation receipt page.
6. **Account** — Demo sign up and login (stored locally using a non-reversible SHA-256 salted digest), profile summary, expandable order history with delivery estimates, and saved wishlist management.
7. **Admin Workspace** — Summary metrics (gross revenue, active orders, total products, low/out-of-stock count), product CRUD (add, edit, and delete with inline confirmation), and order list with status filtering and live status updates (`Placed`, `Confirmed`, `Packed`, `Shipped`, `Delivered`, `Cancelled`).

## Sample Coupons

- `KORA10` — 10% off orders above ₹1,999 (up to ₹800)
- `FIRST500` — Flat ₹500 off orders above ₹3,499
- `FESTIVE15` — 15% off orders above ₹5,999 (up to ₹1,500)

## Project Structure

```text
src/
  assets/images/        # Local studio apparel photography
  components/
    common/             # SmartImage, StarRating, EmptyState, LoadingGrid, Toast
    layout/             # Header, Footer
    product/            # ProductCard
  context/
    StoreContext.tsx    # Centralized state, hash routing, localStorage sync
  data/
    seedData.ts         # 5 categories, 20 products (₹), coupons, sample orders
  pages/
    HomePage.tsx
    ShopPage.tsx
    ProductDetailPage.tsx
    CartPage.tsx
    CheckoutPage.tsx
    AccountPage.tsx
    AdminPage.tsx
  types/
    store.ts            # Shared TypeScript interfaces
  utils/
    format.ts           # INR currency, dates, storage helpers, demo digest
  App.tsx
  index.css
  main.tsx
```

## Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Notes

- **Simulated payments & demo auth:** This project is a client-side demo. It does not process real payments, require API keys, or store real card details, UPI PINs, or plaintext passwords.
- **Resetting data:** Clear your browser's `localStorage` keys prefixed with `kl_` to restore the initial 20 sample products and 3 sample orders.
