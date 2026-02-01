# System Patterns

## Architecture
- Hono router layer with `basePath('/api')`.
- Service layer for validation and business rules.
- Repository interfaces for data access contracts.
- D1/Drizzle implementations behind repository interfaces.

## Cross-Entity Rule
- Services may call other entities' repository interfaces, not other services or routers.

## Data Ownership
- All entities include `ownerUserId` and are scoped to the authenticated user.
- Soft deletes via nullable `deletedAt` field.
