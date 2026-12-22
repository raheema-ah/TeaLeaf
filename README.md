# TeaLeaf — Premium Tea & Coffee E-Commerce Platform

**Tagline:** *Nature in Every Sip.*

A complete, responsive MERN-stack e-commerce storefront and role-protected admin console for a premium Indian tea and coffee brand.

---

## Brand Identity

- **Forest Green:** `#244B35`
- **Cream:** `#F8F5EC`
- **Warm Gold:** `#C5A15A`
- **Dark Brown:** `#382D25`
- **White:** `#FFFFFF`
- Full light/dark mode support with Cormorant Garamond editorial headings and Plus Jakarta Sans body text.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, Multer, Razorpay (test mode ready), Helmet, CORS, Express Rate Limit

---

## Project Structure

```text
tealeaf/
├── client/
│   ├── public/
│   │   ├── images/          # Local brand & product photography
│   │   ├── favicon.svg
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── admin/           # Separate admin login, layout, dashboard, CRUD panels
│   │   ├── assets/          # Tea & Coffee Journal article content
│   │   ├── components/      # Navbar, Footer, ProductCard, SEO, WhatsAppButton, etc.
│   │   ├── context/         # Auth, Cart, Wishlist, Theme, Toast, Config
│   │   ├── layouts/         # Main storefront layout
│   │   ├── pages/           # Home, Shop, Product Details, Cart, Checkout, Auth, Orders, etc.
│   │   ├── services/        # Axios API instance & INR/image helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
└── server/
    ├── config/              # MongoDB connection
    ├── controllers/         # Auth, Products, Categories, Cart, Orders, Admin, Wishlist, Public
    ├── middleware/          # JWT/Admin guards, Multer upload, Error handlers
    ├── models/              # User, Product, Category, Cart, Order, Review, Wishlist, Newsletter, Contact, Setting
    ├── routes/              # REST API routes
    ├── utils/               # Helpers & seed script
    ├── .env.example
    ├── server.js
    └── package.json
```

---

## Local Setup

### 1. Install Dependencies

From the `tealeaf/` directory:

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy the example env files and fill in your real values:

- `server/.env.example` → `server/.env`
  - `MONGODB_URI`: your MongoDB Atlas connection string
  - `JWT_SECRET`: a strong random string
  - `ADMIN_EMAIL` / `ADMIN_PASSWORD`: initial administrator login for seeding
  - `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`: optional Razorpay **test mode** keys (never commit real secrets)
  - `WHATSAPP_NUMBER`: optional business number in digits only (e.g., `91XXXXXXXXXX`) — leave blank if not yet ready
- `client/.env.example` → `client/.env`
  - `VITE_API_URL=http://localhost:5000/api`
  - `VITE_RAZORPAY_KEY_ID`: public test key only (never place the secret key in the client!)

### 3. Seed Sample Data

Creates the 6 categories, 8 demonstration TeaLeaf products (editable by the admin), default store settings, and the admin user configured in `server/.env`:

```bash
npm run seed
```

> **Note:** Sample prices (e.g., Classic Assam Tea 250g – ₹180, Premium Tea Gift Box – ₹499) are demonstration values and can be updated anytime in **Admin → Products & Categories**.

### 4. Run Backend & Frontend

In two terminals:

```bash
# Terminal 1 — API server (http://localhost:5000)
npm run dev:server

# Terminal 2 — React app (http://localhost:5173)
npm run dev:client
```

---

## Key Features

### Customer Storefront
- Full 10-section editorial homepage matching the TeaLeaf brand flow
- Sticky navigation with search overlay, dark/light mode, wishlist count, account link, and cart count badge
- Shop catalogue with search, category filtering, price range slider, in-stock filter, and sorting
- Dedicated product details page with multi-image gallery, dynamic weight pricing (`100g`, `250g`, `500g`, `1kg`), stock indicator, ingredients, preparation instructions, genuine customer reviews, and JSON-LD `Product` structured data
- Persistent shopping cart (guest `localStorage` cart automatically merges into MongoDB upon login)
- Customer registration, login, logout, forgot/reset password (bcrypt hashed passwords + JWT)
- Checkout with Indian address & PIN validation, Cash on Delivery, and Razorpay Test Mode with strict backend HMAC signature verification
- Order history, unique order numbers (`TL-YYYYMMDD-XXXXXX`), status tracking, and cancellation for pending/confirmed orders
- Contact enquiry form and configurable floating WhatsApp button

### Admin Console (`/admin/login`)
- Separate role-protected admin login (`role === 'admin'`)
- Dashboard KPIs (sales, orders, pending orders, products, customers), Recharts sales overview, low-stock alerts, and recent orders
- Full product & category CRUD with Multer multi-image upload and weight-variant pricing
- Order management with status & payment status updates and automatic restocking on cancellation
- Customer directory with per-customer order history
- Inline inventory management per weight variant
- Store settings (WhatsApp number, support email, shipping threshold/charge) and customer enquiries inbox

---

## Main API Routes

| Group | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password/:token` |
| Products | `GET /api/products`, `GET /api/products/:id`, `POST /api/products` (Admin), `PUT /api/products/:id` (Admin), `DELETE /api/products/:id` (Admin), `POST /api/products/:id/reviews` |
| Categories | `GET /api/categories`, `POST /api/categories` (Admin), `PUT /api/categories/:id` (Admin), `DELETE /api/categories/:id` (Admin) |
| Cart | `GET /api/cart`, `POST /api/cart`, `POST /api/cart/merge`, `PUT /api/cart/:id`, `DELETE /api/cart/:id`, `DELETE /api/cart` |
| Wishlist | `GET /api/wishlist`, `POST /api/wishlist/toggle` |
| Orders | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `POST /api/orders/:id/verify-payment`, `PUT /api/orders/:id/cancel` |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/orders`, `PUT /api/admin/orders/:id/status`, `GET /api/admin/customers`, `GET /api/admin/customers/:id/orders`, `PUT /api/admin/inventory/:productId`, `GET/PUT /api/admin/settings`, `GET /api/admin/enquiries` |
| Public & SEO | `POST /api/newsletter`, `POST /api/contact`, `GET /api/config/public`, `GET /api/health`, `GET /sitemap.xml` |

---

## Production Deployment Notes

1. **Database:** Provision a MongoDB Atlas cluster and add its connection string to `MONGODB_URI`.
2. **Backend (Render / Railway / VPS):**
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set `NODE_ENV=production`, `CLIENT_URL` to your frontend domain, strong `JWT_SECRET`, and live/test Razorpay keys.
   - Note: For persistent uploaded images across ephemeral cloud restarts, connect Multer to Cloudinary or AWS S3 instead of local disk `/uploads`.
3. **Frontend (Vercel / Netlify):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set `VITE_API_URL` to your deployed backend URL (e.g., `https://api.yourdomain.com/api`).
   - `vercel.json` is preconfigured for React Router SPA rewrites.
4. **Search Console:** Update `SITE_URL` in `server/.env` and replace `https://tealeaf.example` inside `client/public/robots.txt` and `client/public/sitemap.xml` with your live domain.
