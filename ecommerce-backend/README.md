# ShopX backend

Spring Boot 3 / Java 21 backend for the ShopX React storefront.

## Prerequisites

- Java 21
- Docker Desktop (for PostgreSQL) or PostgreSQL 15+
- Maven Wrapper (included; no global Maven installation required)

## Setup

```powershell
Copy-Item .env.example .env
docker compose up -d postgres
./mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
```

The backend listens on `http://localhost:8080`. Swagger UI is available at `http://localhost:8080/swagger-ui`.

Configuration is read from environment variables: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION`, `REFRESH_EXPIRATION`, and `CORS_ORIGINS`. Flyway validates and migrates the schema automatically.

## Seed accounts

- Admin: `admin@shopx.local` / `Admin123!`
- Demo user: `demo@shopx.local` / `Demo123!`

Change these credentials before using a deployed environment. The seed configuration is restricted to the `dev` profile and runs only when the user table is empty.

## Tests

```powershell
./mvnw.cmd clean verify
```

## Frontend

Run the frontend from `ecommerce-frontend` with `npm install` and `npm run dev`. Set `VITE_API_URL=http://localhost:8080` in its `.env.local`.
