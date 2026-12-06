# DotCart

A full stack e-commerce web application built with React 19, Redux Toolkit, React Router, Node.js, Express and PostgreSQL (PERN stack).

## Features

- Browse, search and filter products
- Command bar search that understands simple phrases like "keyboard under 5000"
- Cart with Undo toast, stock limits and a free shipping bar
- Guest checkout and checkout with an account
- Four payment choices: cash on delivery, Easypaisa, JazzCash and bank transfer
- Safe stock handling (atomic stock update with rollback) and server-side price checks
- Guest order tracking with order number and phone number
- Claim a guest order into your account
- Login and register with JWT and a strong password rule
- Admin dashboard: manage products, restock, manage orders, check payments and see sales stats
- Dark and light theme
- Receipt style order page that prints cleanly on A4
- Mobile friendly design and reduced motion support

## Tech Stack

**Frontend:** React 19, Vite, Redux Toolkit, React Router DOM, plain CSS

**Backend:** Node.js, Express, Sequelize

**Database:** PostgreSQL

**Auth:** JSON Web Tokens (JWT) and password hashing

## Project Structure

```
dotcart/
├── backend/     Express API, models, routes, seed script
├── frontend/    React app (Vite)
├── screenshots/ Images used in this README
└── README.md
```

## How to Run

### Requirements

- Node.js installed
- PostgreSQL installed (https://www.postgresql.org/download/) with an empty database named `dotcart` (create it in pgAdmin 4)

### 1. Backend

```bash
cd backend
npm install
```


```
PORT=5000
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/dotcart
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Replace `YOUR_PASSWORD` with the password you chose when installing PostgreSQL. Then run:

```bash
npm run seed
npm run dev
```

`npm run seed` creates the tables (users, products, orders, order_items) and the demo data. Running it again resets the data. The API starts on http://localhost:5000

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the address shown by Vite (usually http://localhost:5173). In development the Vite server forwards every `/api` request to port 5000.

## Demo Accounts

These accounts are created by `npm run seed`.

| Role  | Email               | Password |
|-------|---------------------|----------|
| Admin | admin@dotcart.com   | admin123 |
| User  | talha@dotcart.com   | talha123 |

## API Overview

All paths start with `/api`.

| Area     | Examples                                                              |
|----------|-----------------------------------------------------------------------|
| Auth     | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`             |
| Products | `GET /products`, `GET /products/:idOrSlug`, admin: `POST`, `PUT`, `DELETE` |
| Orders   | `POST /orders`, `GET /orders/track`, `PATCH /orders/claim`, `GET /orders/mine`, admin: `GET /orders`, `GET /orders/stats`, `PATCH /orders/:id` |

## Screenshots

### Home page
![Home page](screenshots/home.png)

### Shop page
![Shop](screenshots/shop.png)

### Checkout
![Checkout](screenshots/checkout.png)

### Checkout review
![Checkout review](screenshots/checkout_review.png)

### Order receipt
![Order receipt](screenshots/checkout_receipt.png)

### Customer account
![Customer account](screenshots/customer_account.png)

### Admin dashboard
![Admin dashboard](screenshots/admin_dashboard.png)

### Admin products
![Admin products](screenshots/admin_products.png)

### Admin orders
![Admin orders](screenshots/admin_orders.png)

### Admin account
![Admin account](screenshots/admin_account.png)

## Author

**Muhammad Talha**
BS Computer Science, National University of Modern Languages (NUML)
Course: Web Engineering (Open Ended Lab)
