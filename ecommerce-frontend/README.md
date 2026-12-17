# ShopX frontend

ShopX is a React 18 and Vite storefront using Tailwind CSS. This repository currently contains the frontend only; there is no Spring Boot application, database setup, migration, seed data, API documentation, or backend test suite in this checkout.

## Requirements

- Node.js 18 or newer and npm
- A ShopX-compatible API at `http://localhost:8080` (or the URL configured below)

## Run locally

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:3000`. Set `VITE_API_URL` in `.env.local` to the API origin. The client currently expects API routes such as `/api/auth/login`, `/api/products`, `/api/cart`, and `/api/orders`. Authentication refresh uses `/api/auth/refresh` and expects an access token plus an optional refresh token.

To create a production bundle, run `npm run build`. To preview it locally, run `npm run preview`.

## API and accounts

The API must provide the auth, product, category, cart, wishlist, order, and admin endpoints referenced from `src/services`. A backend implementation and `/swagger-ui/index.html` API docs link are not present in this repository. No default admin account or credentials can be verified here; do not rely on demo credentials until the backend seed configuration is available.

## Current implementation notes

- Guest carts are kept in local storage; the frontend attempts to merge them through `POST /api/cart/merge` after login.
- Product listing filters, sorting, and pagination currently run client-side over the fetched product collection.
- Payment controls in the checkout are UI-level simulation only. No payment processor is connected.
- Backend security, stock guarantees, order state rules, migrations, seed data, and integration tests must be implemented and verified in the backend repository.
