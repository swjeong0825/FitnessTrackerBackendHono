# Project Brief

Build a Cloudflare Workers backend for the Fitness Tracker app using Hono with a strict layered architecture (router -> service -> repository interface -> repository D1/Drizzle implementation). The API must match the contract in `backend-api-specification.md` and the requirements in `prompts/prompts_for_backend_mvp.txt`, including authentication, soft deletes, multi-tenancy, and observability.

## Goals
- Implement all specified REST endpoints under `/api`.
- Use Cloudflare D1 with Drizzle ORM and git-versioned migrations.
- Enforce auth and ownership for all reads/writes.
- Provide consistent error envelope and status codes.

## Non-Goals
- Rate limiting.
- CORS middleware.
- Pagination.
