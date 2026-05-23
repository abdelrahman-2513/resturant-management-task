# Restaurant Management API

A modular NestJS + TypeScript + MongoDB API for managing restaurants, users
and follow relationships, including geospatial search and a recommendation
endpoint powered by MongoDB aggregation pipelines.

## Tech Stack

- **NestJS 11** on **Express** with **TypeScript**
- **MongoDB 7** via **Mongoose** (`@nestjs/mongoose`)
- **class-validator / class-transformer** for input validation
- **Swagger** API documentation (`@nestjs/swagger`)
- **Docker / docker-compose** for local dev

## Project Structure

```
src/
├── app.module.ts
├── main.ts
├── config/             # Typed ConfigService + env validation
├── database/           # Mongoose connection module
├── common/             # Shared filter, interceptor, pipes, enums, DTOs
└── features/
    ├── restaurants/    # Restaurant schema, DTOs, service, controller
    ├── users/          # User schema, DTOs, service, controller
    ├── follows/        # User <-> Restaurant follow join collection
    └── recommendations/# Aggregation-based recommendations endpoint
scripts/
└── seed.ts             # Local seed script
```

## Getting Started

### Option A – Run everything in Docker

```bash
cp .env.example .env
docker compose -f docker-compose.dev.yml up --build
```

The API will be available at:

- App: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api-docs`
- MongoDB: `mongodb://localhost:27017/restaurant_management`

### Option B – Run Node locally against Docker Mongo

```bash
cp .env.example .env
docker compose -f docker-compose.dev.yml up -d mongodb
npm install
npm run start:dev
```

### Seed example data

After Mongo is running:

```bash
npm run db:seed
```

The seed script clears existing data and inserts a small set of restaurants,
users and follows so you can immediately try out the recommendations endpoint.

## API Overview

All endpoints are prefixed with the configured API prefix and URI version
(defaults to `/api/v1`).

| Method | Path                                              | Description                                         |
| ------ | ------------------------------------------------- | --------------------------------------------------- |
| POST   | `/restaurants`                                    | Create a restaurant (1–3 cuisines, GeoJSON point)   |
| GET    | `/restaurants?cuisine=burgers&page=1&limit=20`    | List restaurants with optional cuisine filter       |
| GET    | `/restaurants/nearby?latitude=...&longitude=...`  | 1KM geospatial search (override with `radius`)      |
| GET    | `/restaurants/:idOrUniqueName`                    | Lookup by Mongo ObjectId **or** unique slug         |
| POST   | `/users`                                          | Create a user with favorite cuisines                |
| GET    | `/users`                                          | Paginated user list                                 |
| GET    | `/users/:id`                                      | User detail                                         |
| PATCH  | `/users/:id`                                      | Update user                                         |
| POST   | `/follows`                                        | User follows a restaurant                           |
| DELETE | `/follows/:userId/:restaurantId`                  | User unfollows a restaurant                         |
| GET    | `/users/:userId/followed-restaurants`             | Restaurants a user follows                          |
| GET    | `/restaurants/:restaurantId/followers`            | Users following a restaurant                        |
| GET    | `/users/:userId/recommendations`                  | Aggregation-pipeline based restaurant recommendations |

Browse all schemas and try requests interactively via Swagger UI at
`/api-docs`.

## Restaurant Recommendations Logic

`GET /users/:userId/recommendations` runs a single MongoDB aggregation
pipeline on the `users` collection:

1. **Match** the input user by `_id`.
2. **`$lookup`** other users whose `favoriteCuisines` intersect the input
   user's favorites (using `$setIntersection`).
3. **`$lookup`** into `user_restaurant_follows` for those similar users,
   `$group` by `restaurantId` to deduplicate, then `$lookup` the restaurant
   document.
4. **Return** both `similarUsers` and `recommendedRestaurants` in a single
   response.

## Validation & Error Handling

- A global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, transform)
  validates every DTO.
- A global `HttpExceptionFilter` normalizes errors into:
  ```json
  {
    "success": false,
    "statusCode": 400,
    "timestamp": "...",
    "path": "/api/v1/restaurants",
    "method": "POST",
    "message": "Validation failed",
    "errors": ["cuisines: each value in cuisines must be one of the following values: ..."]
  }
  ```
- A global `TransformInterceptor` wraps successful responses:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": { /* ... */ },
    "timestamp": "..."
  }
  ```

## Environment Variables

See `.env.example` for the full list. Only `MONGODB_URI` is mandatory in
production; everything else has sensible defaults.

## Scripts

- `npm run start:dev` – watch-mode dev server
- `npm run build` – compile TypeScript to `dist/`
- `npm run start:prod` – run the compiled build
- `npm run lint` – ESLint + Prettier
- `npm run db:seed` – populate Mongo with example data
- `npm test` – Jest unit tests
