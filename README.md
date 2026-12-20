# ShopSphere

A full-stack multi-role e-commerce and supply chain platform connecting **Customers**, **Retailers**, and **Wholesalers** with role-based dashboards, OTP-verified order fulfillment, multi-stage tracking, and an interactive buyer–seller query system.

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, RESTful APIs
- **Database:** MongoDB & Mongoose (with automatic embedded MongoDB fallback when `MONGO_URI` is not set)
- **Authentication:** JWT (`jsonwebtoken` + `bcryptjs`) with Gmail ID (`@gmail.com`) login & role-based access control
- **Payments:** Stripe API (`PaymentIntents`) with sandbox fallback & Cash on Delivery

## Features

- **Multi-Role Dashboards:**
  - **Customer:** Browse retail catalog, live search autocomplete, category/price/rating filters, wishlist, cart, checkout, product reviews, and order tracking.
  - **Retailer (`/dashboard/retailer`):** Manage retail product catalog, advance order fulfillment stages, verify 4-digit buyer OTPs on delivery, respond to customer inquiries, and source bulk stock from the Wholesale B2B Hub.
  - **Wholesaler (`/dashboard/wholesaler`):** Manage B2B wholesale listings with MOQ pricing, fulfill retailer bulk orders with OTP verification, and answer retailer inquiries.
- **Order Fulfillment & Multi-Stage Tracking:**
  - 6-stage lifecycle: `Placed` → `Confirmed` → `Packed` → `Shipped` → `Out for Delivery` → `Delivered`
  - 4-digit delivery OTP generated per order and verified by the seller before marking an order delivered.
- **Customer–Seller Query System:**
  - Buyers submit product questions directly from product pages and track responses in their Orders & Queries portal.
  - Sellers reply directly from their dedicated dashboard.

## Project Structure

```text
ShopSphere/
├── client/                 # React.js + Vite frontend
│   ├── public/
│   └── src/
│       ├── components/     # Navbar, Logo, AuthModal, ProductCard, Footer
│       ├── context/        # AuthContext, CartContext
│       ├── pages/          # HomePage, ProductsPage, ProductDetailPage, CartPage, WishlistPage, OrdersPage, SellerDashboard
│       └── utils/          # API helper & currency/discount formatters
├── server/                 # Node.js + Express.js backend
│   └── src/
│       ├── config/         # MongoDB connection (MONGO_URI or embedded fallback)
│       ├── middleware/     # JWT verification & role authorization
│       ├── models/         # User, Product, Order, Inquiry
│       ├── routes/         # auth, products, orders, inquiries, payments
│       └── seed.js         # Initial demo catalog, users, orders & inquiries
└── package.json            # Root scripts to run API & Web concurrently
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dakshsen555-spec/ShopSphere.git
cd ShopSphere
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

Edit `server/.env` (created or copy from your environment):

```env
PORT=5000
MONGO_URI=
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=sk_test_placeholder
CLIENT_URL=http://localhost:5173
```

> If `MONGO_URI` is left blank, the server automatically starts an embedded MongoDB instance and seeds sample data on boot.

### 4. Run the application

```bash
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`

### 5. Build for production

```bash
npm run build
```

## Demo Accounts

All demo accounts use password `password123`:

| Role | Gmail ID |
| :--- | :--- |
| **Customer** | `shopsphere.customer@gmail.com` |
| **Retailer** | `shopsphere.retailer@gmail.com` |
| **Wholesaler** | `shopsphere.wholesaler@gmail.com` |

## API Endpoints

| Resource | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` |
| **Products** | `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`, `POST /api/products/:id/reviews` |
| **Orders** | `POST /api/orders`, `GET /api/orders/mine`, `GET /api/orders/seller`, `GET /api/orders/:id`, `PATCH /api/orders/:id/stage`, `POST /api/orders/:id/verify-otp` |
| **Inquiries** | `GET /api/inquiries/product/:productId`, `GET /api/inquiries/mine`, `GET /api/inquiries/seller`, `POST /api/inquiries`, `PATCH /api/inquiries/:id/reply` |
| **Payments** | `POST /api/payments/create-intent` |
