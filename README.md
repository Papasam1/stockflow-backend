# StockFlow Backend

![release](https://img.shields.io/github/v/release/Papasam1/stockflow-backend)
![license](https://img.shields.io/github/license/Papasam1/stockflow-backend)

REST API for the StockFlow Inventory Management system — Node.js + Express + MongoDB.

## Release

Initial release: v0.1.0

## Project Structure

```
stockflow-backend/
├── .env.example
├── package.json
└── src/
    ├── server.js                  # Express app + startup
    ├── config/
    │   ├── db.js                  # Mongoose connection
    │   └── seed.js                # Database seeder
    ├── models/
    │   ├── User.js
    │   ├── Product.js             # Auto-computes status from qty
    │   ├── Category.js            # Virtual count of products
    │   ├── Supplier.js            # Virtual count of products
    │   └── Activity.js            # Audit log
    ├── controllers/
    │   ├── authController.js
    │   ├── productController.js   # CRUD + stock-in / stock-out
    │   ├── categoryController.js
    │   ├── supplierController.js
    │   ├── activityController.js
    │   └── reportController.js    # Aggregation pipeline
    ├── routes/
    │   ├── auth.js
    │   ├── products.js
    │   ├── categories.js
    │   ├── suppliers.js
    │   └── misc.js                # Activity + reports
    └── middleware/
        ├── auth.js                # JWT protect + adminOnly guards
        └── errorHandler.js        # Centralised JSON error responses
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET at minimum
```

### 3. Seed the database
```bash
npm run seed
# Creates admin user, 5 categories, 3 suppliers, 5 products, activity log
```

### 4. Start the server
```bash
npm run dev     # development (nodemon)
npm start       # production
```

Server runs on **http://localhost:5000** by default.

---

## Authentication

All routes except `POST /api/auth/login` require a Bearer token.

```
Authorization: Bearer <token>
```

---

## API Reference

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST   | `/api/auth/login` | ❌ | Login → returns `{ token, user }` |
| GET    | `/api/auth/me`    | ✅ | Current user profile |
| PATCH  | `/api/auth/me`    | ✅ | Update name / email |

**Login body:**
```json
{ "email": "admin@stockflow.ng", "password": "password" }
```

---

### Products

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/api/products`              | ✅ | List products (paginated) |
| POST   | `/api/products`              | ✅ | Create product |
| GET    | `/api/products/:id`          | ✅ | Get single product |
| PATCH  | `/api/products/:id`          | ✅ | Update product |
| DELETE | `/api/products/:id`          | 🔒 admin | Delete product |
| POST   | `/api/products/:id/stock-in` | ✅ | Add stock |
| POST   | `/api/products/:id/stock-out`| ✅ | Remove stock |

**GET /api/products query params:**
- `search` — filter by name or SKU
- `category` — filter by category ObjectId
- `status` — `In Stock` | `Low Stock` | `Out of Stock`
- `page`, `limit` — pagination (default: page=1, limit=20)

**Create / update body:**
```json
{
  "name":     "Wireless Headphones",
  "sku":      "WH-001",
  "category": "<categoryId>",
  "supplier": "<supplierId>",
  "qty":      45,
  "price":    12500
}
```
`status` is computed automatically from `qty` — do not send it.

**Stock in/out body:**
```json
{ "qty": 10 }
```

---

### Categories

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/api/categories`     | ✅ | List all (includes product count) |
| POST   | `/api/categories`     | ✅ | Create category |
| GET    | `/api/categories/:id` | ✅ | Get single |
| PATCH  | `/api/categories/:id` | ✅ | Update |
| DELETE | `/api/categories/:id` | 🔒 admin | Delete |

**Body:**
```json
{ "name": "Electronics", "icon": "💻" }
```

---

### Suppliers

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/api/suppliers`     | ✅ | List all (includes product count) |
| POST   | `/api/suppliers`     | ✅ | Create supplier |
| GET    | `/api/suppliers/:id` | ✅ | Get single |
| PATCH  | `/api/suppliers/:id` | ✅ | Update |
| DELETE | `/api/suppliers/:id` | 🔒 admin | Delete |

**Body:**
```json
{ "name": "TechHub Nigeria", "contact": "+234 801 234 5678", "email": "sales@techhub.ng" }
```

---

### Activity Log

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/api/activity?limit=20` | ✅ | Recent activity (newest first) |

---

### Reports

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET    | `/api/reports/summary` | ✅ | Aggregated dashboard stats |

**Response shape:**
```json
{
  "totalProducts":    5,
  "totalSuppliers":   3,
  "totalCategories":  5,
  "stockValue":       2572500,
  "statusBreakdown":  [{ "status": "In Stock", "count": 2 }, ...],
  "categoryBreakdown":[{ "name": "Electronics", "icon": "💻", "count": 2 }, ...]
}
```

---

### Health

```
GET /api/health  →  { "status": "ok", "timestamp": "..." }
```

---

## Connecting to the React frontend

In `stockflow/src/`, create a file `src/api/client.js`:

```js
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiFetch = async (path, options = {}) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
};
```

Then replace seed data usage with `apiFetch('/products')`, etc.

Add to `stockflow/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

---

## Status Auto-logic

`Product.status` is never set manually — the model computes it:

| qty | status |
|-----|--------|
| 0 | Out of Stock |
| 1–10 | Low Stock |
| 11+ | In Stock |
