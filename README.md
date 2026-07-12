# GPD Classic Booty — Luxury Fashion eCommerce

A modern, mobile-responsive eCommerce website for **GPD Classic Booty**, a fashion & lifestyle brand
selling clothing, shoes, bags, watches, jewelry, sportswear and beauty — from Monrovia, Liberia to the world.

Built as a **zero-dependency static site** (HTML + CSS + vanilla JavaScript): no build step, no framework,
no external assets. All product imagery is generated inline as SVG, so pages load instantly and the whole
store works offline as a PWA.

## Run it

Open `index.html` directly, or serve the folder for full PWA/service-worker support:

```bash
python3 -m http.server 8080
# → http://localhost:8080
```

Deploy anywhere static hosting is available (GitHub Pages, Netlify, Vercel, Cloudflare Pages, cPanel).

## What's inside

### Storefront
| Page | Features |
|---|---|
| `index.html` | Hero, promo tiles, flash-sale countdown, featured carousel, best sellers, new arrivals, category tiles, men's/women's/shoes/accessories banners, AI-style recommendations, testimonials, Instagram-style gallery, newsletter, trust & payment strip |
| `shop.html` | 40+ products in 10 categories; filter by category/price/size/color/rating/offers; live search; 6 sort orders; grid & list views; quick-view modal; pagination; wishlist & compare from every card |
| `product.html` | Multi-image gallery with hover zoom, size & color selectors, quantity, Add to Cart / Buy Now, stock indicators, specs table, customer reviews (write your own), frequently-bought-together, related & recently-viewed products, JSON-LD product schema |
| `cart.html` | Update/remove items, coupon codes (`GPD10`, `CLASSIC20`, `FREESHIP`, `WELCOME15`, `GOLD50`), shipping calculator by zone, free-shipping progress, order summary |
| `checkout.html` | Customer info, shipping address, standard/express delivery, payments (Visa/Mastercard card form, PayPal, Stripe, **MTN Mobile Money**, **Orange Money**, Cash on Delivery), order confirmation with printable invoice |
| `account.html` | Register/login, order history with "buy again", wishlist, saved addresses, profile settings, **Gold Points loyalty** (1 pt/$) and **referral codes** |
| `wishlist.html`, `compare.html` | Saved favorites; side-by-side comparison of up to 4 products |
| Content pages | About, Contact, FAQ, Blog (6 articles), Lookbook, Careers, Privacy, Terms, Shipping Policy, Returns |

### Admin panel — `admin.html`
Demo login: `admin@gpdclassicbooty.com` / `admin123`

- Dashboard: revenue/orders/customers/AOV stat tiles, 30-day revenue chart, sales-by-category and
  order-status charts (accessible, CVD-validated palette), low-stock alerts, recent orders
- Products: full CRUD (changes appear on the storefront immediately)
- Categories, Inventory (quick stock adjustments), Orders (status management),
  Customers (lifetime value), Coupons (create your own), Blog, Settings

### Platform features
- **Responsive** — phone → desktop, mobile nav drawer, mobile filter drawer
- **PWA** — `manifest.webmanifest` + `sw.js` offline caching, installable
- **SEO** — per-page titles/descriptions, Open Graph, JSON-LD (Organization + Product), `sitemap.xml`, `robots.txt`
- **Multi-currency** — USD, LRD, EUR, GBP, NGN (header switcher)
- **Multi-language** — English / French UI strings (header switcher)
- **Live chat** — concierge widget with instant answers on shipping, payments, sizing, returns
- **Recommendations** — scored from cart + wishlist + browsing history
- Flash sales with countdown, recently viewed, frequently bought together, testimonials, newsletter capture

## Notes for production

This build uses `localStorage` to simulate the backend (accounts, orders, admin data) so the entire
experience is testable without a server. To take it live, connect the same UI to a real backend:

1. **Payments** — replace the simulated checkout with Stripe/PayPal SDKs and an MTN/Orange Money aggregator.
2. **Auth & orders** — move accounts and orders to a database behind an API; hash passwords server-side.
3. **Email/SMS** — wire order events to an email (e.g. Resend/Mailgun) and SMS provider.
4. **Analytics** — add your Google Analytics ID in Admin → Settings (placeholder provided).
5. **Images** — swap the generated SVG placeholders for product photography (same `<img>` slots).

© 2026 GPD Classic Booty.
