# ghadiShop

A full-stack e-commerce web application built with React (Vite) + FastAPI + PostgreSQL.

## Features

- **Auth** — Signup, login, JWT sessions, email verification via Resend API
- **Catalog** — Products, categories, search & filter, pagination
- **Cart** — Server-persisted cart (survives across devices/sessions)
- **Checkout** — Stripe test-mode payments with webhooks
- **Recommendations** — Rule-based scoring (category + tags + price) + popularity fallback for cold-start. Event logging for future ML upgrade.
- **Admin panel** — CRUD for products and categories (admin role required)
- **Order history** — Full order tracking per user

---

## Quick Start

### 1. Start PostgreSQL

With Docker Desktop installed:
```bash
docker compose up -d
```

Without Docker — install PostgreSQL 16 and create:
```sql
CREATE USER ghadishop WITH PASSWORD 'devpassword';
CREATE DATABASE ghadishop OWNER ghadishop;
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Copy and fill in your API keys
copy .env.example .env
```

Edit `backend\.env` and fill in:
- `RESEND_API_KEY` — from https://resend.com (free tier)
- `STRIPE_SECRET_KEY` — from https://dashboard.stripe.com (test mode)
- `STRIPE_WEBHOOK_SECRET` — from `stripe listen` output (see below)

Run migrations:
```bash
alembic upgrade head
```

Seed sample data (categories + 12 products + admin user):
```bash
python seed.py
```
> Admin login: `admin@ghadishop.dev` / `Admin1234!`

Start the API:
```bash
uvicorn app.main:app --reload
```
> API docs: http://localhost:8000/docs

### 3. Frontend setup

```bash
cd frontend
copy .env.example .env      # fill VITE_STRIPE_PUBLISHABLE_KEY
npm install
npm run dev
```
> App: http://localhost:5173

### 4. Stripe webhooks (for checkout)

Install the [Stripe CLI](https://stripe.com/docs/stripe-cli), then in a third terminal:
```bash
stripe listen --forward-to localhost:8000/checkout/webhook
```
Copy the `whsec_...` secret printed and paste it into `backend\.env` as `STRIPE_WEBHOOK_SECRET`.

Test card: `4242 4242 4242 4242` — any future date — any CVC

---

## Project structure

```
ghadiShop/
├── docker-compose.yml        # Postgres + pgAdmin
├── backend/                  # FastAPI app
│   ├── app/
│   │   ├── main.py           # App entry, CORS, router includes
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response models
│   │   ├── routers/          # Auth, products, cart, orders, checkout, recommendations, admin
│   │   ├── services/         # Auth, email, Stripe, recommender, event logger
│   │   └── core/security.py  # JWT dependencies
│   ├── alembic/              # DB migrations
│   └── seed.py               # Dev data seeder
└── frontend/                 # React + Vite
    └── src/
        ├── api/              # Axios API client modules
        ├── context/          # AuthContext, CartContext
        ├── components/       # ProductCard, ProductGrid, Navbar, ProtectedRoute
        └── pages/            # All pages incl. admin/
```

## Env variables reference

### backend/.env
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Random string ≥32 chars |
| `RESEND_API_KEY` | From resend.com dashboard |
| `EMAIL_FROM` | Sender (e.g. `ghadiShop <onboarding@resend.dev>`) |
| `FRONTEND_URL` | Frontend origin for CORS + email links |
| `STRIPE_SECRET_KEY` | `sk_test_...` from Stripe dashboard |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from `stripe listen` |

### frontend/.env
| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend URL (default: `http://localhost:8000`) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_...` from Stripe dashboard |

## Email verification — dev note

Resend's free tier restricts outgoing email to your own verified Resend account email address until you add and verify a domain. For local testing, sign up to a Resend account and send test signups to that same email.
