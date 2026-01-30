# Sira Collections (MVP)

## Tech

- Frontend: HTML + CSS + Vanilla JS (`/public`)
- Backend: Node.js + Express (`/backend`)
- DB: MongoDB + Mongoose
- Auth: JWT + role-based access (Owner / Buyer)

## Setup

1) Install dependencies

```bash
npm install
```

2) Create `.env`

Copy `.env.example` to `.env` and set:

- `MONGO_URI`
- `JWT_SECRET`
- `PORT` (optional)

3) Start MongoDB

Make sure MongoDB is running (local or Atlas).

4) Run the app

```bash
npm run dev
```

Open:

- `http://localhost:5000/login.html`
- `http://localhost:5000/index.html`
- `http://localhost:5000/owner.html`

## Roles

- Buyer: can browse and place orders (checkout)
- Owner: can add/edit/delete products in the dashboard

## API (quick reference)

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/products`
- `POST /api/products` (Owner)
- `PUT /api/products/:id` (Owner)
- `DELETE /api/products/:id` (Owner)
- `POST /api/orders` (Buyer)
