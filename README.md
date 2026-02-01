# Fitness Tracker API - Hono on Cloudflare Workers

Backend API for the Fitness Tracker app, built on [Hono](https://hono.dev/) and deployed to [Cloudflare Workers](https://workers.cloudflare.com/). The API implements the contract in `backend-api-specification.md` and the architecture constraints in `prompts/prompts_for_backend_mvp.txt`.

## Features

- Hono router with layered architecture (router/service/repo)
- Cloudflare D1 + Drizzle ORM
- Clerk JWT auth (Bearer token)
- Soft deletes and per-user data isolation
- Request ID and structured logging
- Consistent error envelope

## Prerequisites

- Node.js 18+
- Cloudflare account (for deployment)

## Getting Started

### Installation

```bash
npm install
```

### Environment Variables

Create a `.dev.vars` file for local development:

```bash
cp .dev.vars.example .dev.vars
```

Set the following variables:

- `CLERK_SECRET_KEY`

For production, use Cloudflare Workers secrets:

```bash
wrangler secret put CLERK_SECRET_KEY
```

### Development

```bash
npm run dev
```

Local server: `http://localhost:8787/api`

## Database Migrations (D1 + Drizzle)

### Generate migration SQL

```bash
npx drizzle-kit generate
```

### Apply locally

```bash
wrangler d1 migrations apply fitness-tracker-db --local
```

### Apply to remote

```bash
wrangler d1 migrations apply fitness-tracker-db
```

## Project Structure

```
backendHono/
├── src/
│   ├── app.ts
│   ├── index.ts
│   ├── db/
│   ├── middleware/
│   ├── errors/
│   └── entities/
├── migrations/
├── drizzle.config.ts
├── wrangler.toml
└── README.md
```

## API Endpoints (Base URL: `/api`)

### Health
```bash
curl -H "Authorization: Bearer <JWT>" http://localhost:8787/api/health
```

### Sync
```bash
curl -H "Authorization: Bearer <JWT>" \
  http://localhost:8787/api/users/<USER_ID>/data
```

### Categories
```bash
# list
curl -H "Authorization: Bearer <JWT>" \
  http://localhost:8787/api/users/<USER_ID>/categories

# create
curl -X POST -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" \
  -d '{"name":"Cardio"}' \
  http://localhost:8787/api/users/<USER_ID>/categories

# update
curl -X PUT -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" \
  -d '{"name":"Updated Name"}' \
  http://localhost:8787/api/categories/<CATEGORY_ID>

# delete
curl -X DELETE -H "Authorization: Bearer <JWT>" \
  http://localhost:8787/api/categories/<CATEGORY_ID>
```

### Resources
```bash
# list
curl -H "Authorization: Bearer <JWT>" \
  http://localhost:8787/api/users/<USER_ID>/resources

# create
curl -X POST -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" \
  -d '{"categoryId":"cat_123","title":"Course","url":"https://example.com","status":"ongoing"}' \
  http://localhost:8787/api/users/<USER_ID>/resources

# update
curl -X PUT -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" \
  -d '{"status":"completed"}' \
  http://localhost:8787/api/resources/<RESOURCE_ID>

# delete
curl -X DELETE -H "Authorization: Bearer <JWT>" \
  http://localhost:8787/api/resources/<RESOURCE_ID>
```

### Resource Completions
```bash
# list
curl -H "Authorization: Bearer <JWT>" \
  "http://localhost:8787/api/users/<USER_ID>/completions?startDate=2026-01-01&endDate=2026-01-31"

# create
curl -X POST -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" \
  -d '{"resourceId":"res_123","date":"2026-01-26"}' \
  http://localhost:8787/api/users/<USER_ID>/completions

# delete
curl -X DELETE -H "Authorization: Bearer <JWT>" \
  http://localhost:8787/api/completions/<COMPLETION_ID>
```
