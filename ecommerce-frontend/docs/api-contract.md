# ShopX API contract

This contract is derived from the current React frontend in `ecommerce-frontend/src`. The API base URL is `VITE_API_URL` (default `http://localhost:8080`). Axios service calls include the `/api` prefix. Native `fetch()` calls are same-origin and include `/api` in some pages but omit it in others; the canonical backend contract below always uses `/api`.

## Cross-cutting rules

### Authentication

- Public endpoints are explicitly marked **public**.
- Authenticated endpoints require `Authorization: Bearer <accessToken>`.
- Admin endpoints require the `ADMIN` role.
- Access tokens are stored as `localStorage.token`; refresh tokens are stored as `localStorage.refreshToken`.
- On a 401, the Axios interceptor calls `POST /api/auth/refresh` with `{ "refreshToken": "..." }`, stores the returned access token, and retries the original request once. If refresh fails, the frontend clears tokens and navigates to `/login`.
- Login and registration responses must contain `token`, `refreshToken` (recommended), and `user`.

### Error format

Return this JSON shape for all handled errors, including validation, authentication, authorization, not found, and conflicts:

```json
{
  "timestamp": "2026-12-06T12:00:00Z",
  "status": 400,
  "error": "VALIDATION_ERROR",
  "message": "One or more fields are invalid.",
  "path": "/api/auth/register",
  "fieldErrors": { "email": "Email is already registered." }
}
```

The frontend reads `response.data.message` first and may fall back to `response.data.error`. `fieldErrors` is optional.

### Pagination

Canonical list responses use Spring-style pagination:

```json
{
  "content": [],
  "page": 0,
  "size": 12,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

For compatibility with existing admin pages, list endpoints may also include aliases such as `products`, `orders`, `users`, `pages`, `total`, and `totalPages`.

## Authentication and profile

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ fullName, email, password }` | `{ token, refreshToken, user }` |
| POST | `/api/auth/login` | Public | `{ email, password }` | `{ token, refreshToken, user }` |
| POST | `/api/auth/refresh` | Public with refresh token | `{ refreshToken }` | `{ token, refreshToken, user? }` |
| POST | `/api/auth/logout` | User | Optional `{ refreshToken }` | `204` or `{ message }` |
| GET | `/api/auth/me` | User | — | User DTO |
| PUT | `/api/auth/me` | User | Profile fields; frontend service sends an arbitrary profile object | Updated User DTO |
| PUT | `/api/auth/change-password` | User | `{ currentPassword, newPassword }` | `204` or `{ message }` |

The existing `UserProfile` page currently calls bare `/users/profile` and `/users/change-password`; these are frontend bugs. The backend canonical paths are the `/api/auth/...` paths above. A temporary compatibility alias may be provided during migration.

User DTO fields used by the frontend: `id`, `email`, `fullName` or `name`, optional `firstName`, `phone`, `address`, and `role` (`USER` or `ADMIN`).

## Categories

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/api/categories` | Public | — | Category array or page; each item has `id`, `name`, optional `description`, `image`/`imageUrl` |
| GET | `/api/categories/{id}` | Public | — | Category DTO |
| POST | `/api/categories` | Admin | `{ name, description?, image? }` | Created Category DTO |
| PUT | `/api/categories/{id}` | Admin | Same fields | Updated Category DTO |
| DELETE | `/api/categories/{id}` | Admin | — | `204` |

The category manager sends the same JSON body for create and update and expects the saved object in the response.

## Products and catalog

| Method | Path | Auth | Request/query | Response |
|---|---|---|---|---|
| GET | `/api/products` | Public | `page`, `size` or `limit`, `search`/`q`, `category` or `categoryId`, `minPrice`, `maxPrice`, `minRating`, `available`/`inStock`, `sort` | Product page; compatibility aliases `products`, `totalPages` are accepted by admin pages |
| GET | `/api/products/{id}` | Public | — | Product detail DTO |
| POST | `/api/products` | Admin | `{ name, description, price, comparePrice?, stock, category/categoryId, brand?, tags?, images? }` | Created Product DTO |
| PUT | `/api/products/{id}` | Admin | Same product fields | Updated Product DTO |
| DELETE | `/api/products/{id}` | Admin | — | `204` |
| POST | `/api/products/{id}/image` | Admin | `multipart/form-data`, image file | `{ url }` or `{ urls: [] }` |
| POST | `/api/upload` | Admin | `multipart/form-data` with repeated `images` fields | `{ urls: [] }` |

Product DTO fields used in the UI: `id`, `name`, `description`, `price`, optional `originalPrice`/`comparePrice`, `stock`, `image`/`imageUrl`, `images`, `category` (`{ id, name }`) or `categoryId`, `rating`/`averageRating`, `reviewCount`, and optional `createdAt`/`sold`.

The public product page loads related products by calling `/api/products?categoryId={id}`. Product URLs currently have both `/product/{id}` and `/products/{id}` aliases; both frontend routes must resolve to the same detail API.

## Cart

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/api/cart` | User | — | `{ items: CartItem[], totalItems, totalPrice }` |
| POST | `/api/cart/items` | User | `{ productId, quantity }` | Cart DTO |
| PUT | `/api/cart/items/{itemId}` | User | `{ quantity }` | Cart DTO |
| DELETE | `/api/cart/items/{itemId}` | User | — | Cart DTO |
| DELETE | `/api/cart` | User | — | `204` or empty Cart DTO |
| POST | `/api/cart/merge` | User | `{ items: [{ productId, quantity }] }` | Merged Cart DTO |

Cart items must expose `id` (cart-item id), `productId` or nested `product.id`, `product`/product fields, `quantity`, and `price`. Guest carts are local-only objects and are sent to `/api/cart/merge` after a successful login. The merge operation must add quantities, validate current stock, and be idempotent for retries.

## Wishlist

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/api/wishlist` | User | — | Array, `{ items: [] }`, or page of wishlist items |
| POST | `/api/wishlist/{productId}` | User | — | Created wishlist item or product reference |
| DELETE | `/api/wishlist/{productId}` | User | — | `204` |

The frontend accepts wishlist entries shaped as `{ productId }`, `{ id }`, or `{ product: Product }`.

## Addresses

The current profile UI embeds one address in the profile object and checkout sends an inline address. The canonical REST resource for the requested full feature is:

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/api/addresses` | User | — | Address array |
| POST | `/api/addresses` | User | `{ label?, fullName, phone, address/street, city, postalCode, country, isDefault? }` | Created Address DTO |
| PUT | `/api/addresses/{id}` | User | Same fields | Updated Address DTO |
| DELETE | `/api/addresses/{id}` | User | — | `204` |

## Orders and checkout

| Method | Path | Auth | Request/query | Response |
|---|---|---|---|---|
| POST | `/api/orders` | User | `{ items: [{ productId, quantity, price? }], shippingAddress: { fullName, phone, address, city, postalCode }, paymentMethod, subtotal?, shippingCost?, total? }` | Created Order DTO with `id`/`orderId` |
| GET | `/api/orders/my` | User | `page`, `size`, optional `status` | Order page/array |
| GET | `/api/orders/my-orders` | User | Compatibility alias used by `Orders.jsx` | Same as `/api/orders/my` |
| GET | `/api/orders/{id}` | User/Admin | — | Order detail DTO |
| GET | `/api/orders/my-orders/{id}` | User | Compatibility alias used by `OrderDetails.jsx` | Order detail DTO |
| PUT | `/api/orders/{id}/cancel` | User | — | Updated Order DTO |
| PATCH | `/api/orders/{id}/cancel` | User | Compatibility alias used by `OrderDetails.jsx` | Updated Order DTO |

Checkout sends `paymentMethod` values `cod` or `card`, plus client-calculated totals. The backend must recalculate totals from current product prices, validate stock, decrement stock, create order items and payment, and clear the user cart in one transaction. Client totals are informational only.

Canonical order statuses are uppercase: `PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`. Existing admin UI uses lower-case values (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`) and a non-contract `confirmed` state. The backend stores only the canonical enum and maps `confirmed` to `PAID` when accepting or returning the legacy UI value; there is no `CONFIRMED` database status. Users may cancel only before shipment.

Order DTO fields used by pages: `id`, `createdAt`, `status`, `items`/`orderItems`, `shippingAddress`, `paymentMethod`, `paymentStatus`/`isPaid`, `paidAt`, `subtotal`/`itemsPrice`, `shippingCost`/`shippingPrice`, `tax`, and `total`/`totalPrice`.

## Reviews and ratings

The current product detail UI reads review data but does not currently issue review mutations. Implement the missing REST API:

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/api/products/{productId}/reviews` | Public | `page`, `size`, `sort` | Review page |
| POST | `/api/products/{productId}/reviews` | User | `{ rating, title?, comment }` | Created Review DTO |
| PUT | `/api/reviews/{reviewId}` | Review owner | `{ rating, title?, comment }` | Updated Review DTO |
| DELETE | `/api/reviews/{reviewId}` | Review owner/Admin | — | `204` |

The service must reject reviews unless the user has a delivered/paid order containing the product and must enforce one review per user/product. Product DTOs expose `averageRating` and `reviewCount`.

## Admin

The service layer exposes these admin calls; several pages also use equivalent native-fetch paths:

| Method | Canonical path | Auth | Request/query | Response |
|---|---|---|---|---|
| GET | `/api/admin/stats` | Admin | — | `{ revenue, ordersCount, usersCount?, productsCount?, topProducts, lowStock, sales? }` |
| GET | `/api/admin/stats/sales` | Admin | `period` | Sales series |
| GET | `/api/admin/orders` | Admin | `page`, `size`/`limit`, `search`, `status` | Order page; aliases `orders`, `pages`, `total` |
| GET | `/api/admin/orders/{id}` | Admin | — | Order detail, optionally wrapped as `{ order }` |
| PUT | `/api/admin/orders/{id}/status` | Admin | `{ status }` | Updated Order DTO |
| PATCH | `/api/admin/orders/{id}/status` | Admin | Compatibility alias | Updated Order DTO |
| GET | `/api/admin/users` | Admin | `page`, `size`/`limit`, `search`, `role` | User page; aliases `users`, `pages`, `total` |
| GET | `/api/admin/users/{id}` | Admin | — | User DTO |
| PUT | `/api/admin/users/{id}` | Admin | Editable user fields | Updated User DTO |
| DELETE | `/api/admin/users/{id}` | Admin | — | `204` |
| PUT | `/api/admin/users/{id}/toggle-role` | Admin | — | Updated User DTO |
| PATCH | `/api/admin/users/{id}/role` | Admin | `{ role }` | Compatibility alias used by `ManageUsers.jsx` |

Admin product/category CRUD uses the public `/api/products` and `/api/categories` resource paths with admin authorization. The dashboard also currently calls public-looking `/api/orders?limit=6&sort=-createdAt` and `/api/products?sort=-sold&limit=5` while authenticated as admin; those calls should remain available with role-aware filtering.

## Frontend inconsistencies to fix during integration

1. Replace native `fetch()` calls that omit `/api` (`/admin/*`, `/users/*`) with the centralized Axios client or canonical `/api` paths.
2. Normalize orders to one list path (`/api/orders/my`) and one cancellation method (`PUT /api/orders/{id}/cancel`). Keep aliases temporarily for compatibility.
3. Normalize admin order statuses to uppercase enum values and remove the UI-only `confirmed` state unless the product owner explicitly wants it.
4. Mount and use address CRUD in profile/checkout; current checkout submits an inline address only.
5. Add review submission/edit/delete UI wiring; current product pages only consume product/related-product data.
6. Remove the duplicate `src/services/Authservice.js` or make it delegate to the canonical `/api/auth/*` service; `AuthContext` currently imports `services/index.js`.
7. The product listing page currently filters the fetched collection client-side. The backend should still support server-side filters and Spring pagination for production scale.

