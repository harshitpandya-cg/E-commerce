# Next.js E-Commerce Web Application

Full-stack E-Commerce application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB & Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

## Features

### Storefront (User Side)
- Home page with featured products, categories, and new arrivals
- Product listing with search, category/brand filters, sorting, and pagination
- Product detail pages with variants, stock availability, related products, and verified-purchase reviews
- Persistent Cart (Zustand + `localStorage` for guests, automatic merge & sync with MongoDB on login)
- Wishlist store and `/wishlist` page
- Cash on Delivery (COD) checkout with React Hook Form + Zod validation
- Order tracking, status timeline, user cancellation (`PENDING`/`CONFIRMED`), and 7-day return requests (`DELIVERED`)

### Admin Panel (`/admin`)
- Dashboard with order statistics, low-stock alerts, and revenue ledger (Today, Yesterday, This Week, Last Week)
- Order management with status filtering, search, pagination, and controlled state-machine transitions
- Product management (Create, Edit, Soft-Delete) with automatic storefront revalidation

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` (see `.env.example`):
   ```env
   DB_URL="your_mongodb_connection_string"
   AUTH_SECRET="your_nextauth_secret"
   NEXT_PUBLIC_STORE_NAME="My Ecommerce Store"
   ```
3. Seed the database:
   ```bash
   npx tsx src/lib/seed.ts
   ```
   Default Admin credentials: `admin@ecommerce.local` / `Admin@123`
4. Run the development server:
   ```bash
   npm run dev
   ```

## Order Status Transition Table

| From | Allowed Next Statuses | Role |
| :--- | :--- | :--- |
| `PENDING` | `CONFIRMED`, `REJECTED`, `CANCELLED` | Admin (`CONFIRMED`, `REJECTED`), User/Admin (`CANCELLED`) |
| `CONFIRMED` | `SHIPPED`, `REJECTED`, `CANCELLED` | Admin (`SHIPPED`, `REJECTED`), User/Admin (`CANCELLED`) |
| `SHIPPED` | `DELIVERED` | Admin |
| `DELIVERED` | `RETURN_REQUESTED` | User (within 7 days) |
| `RETURN_REQUESTED` | `RETURNED`, `RETURN_REJECTED` | Admin |

## Revenue Rules
- `DELIVERED` → creates a `SALE` `RevenueEntry` (`+totalAmount`)
- `RETURNED` → creates a `REFUND` `RevenueEntry` (`-totalAmount`)
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do not count toward revenue.

## State Management (Zustand)
- **Cart & Wishlist** use Zustand with `persist` (`localStorage`) so guest state survives refreshes without requiring a React Context Provider.
- **Database Sync:** On login, `CartSyncProvider` merges the guest cart with MongoDB (`POST /api/cart`), clamps quantities to available stock, and replaces the local store with the merged server cart. On logout, the local cart is cleared while the DB cart is preserved.
- **Local UI state** (modals, form inputs, loading flags) remains local to components.
