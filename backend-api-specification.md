# Backend API Specification

This document specifies the REST API interface that the frontend's `DataAdapter` communicates with.

## Authentication

All endpoints require Bearer token authentication from the auth layer:

```
Authorization: Bearer <JWT_TOKEN>
```

The token is obtained from the `useAuth()` hook via `getToken()` method.

## Base URL

```
Development: http://localhost:3000/api
Production:  https://api.yourapp.com/api
```

Configured via `EXPO_PUBLIC_API_URL` environment variable.

## Default Data Management

The backend stores template data in `default_categories` and `default_resources` tables. When a new user is initialized via the `/users/:userId/initialize` endpoint, the system:

1. Checks if the user already has data (has any categories)
2. If not, copies all template categories and resources from the default tables
3. Generates new UUIDs for the user's data (not reusing template IDs)
4. Creates proper category ID mappings for resources

**Template Data Updates**: The default template data is managed through database migrations. When you want to update the templates (add new default categories/resources), create a new migration file that modifies the `default_categories` and `default_resources` tables. This does NOT affect existing users - only new users initialized after the migration will receive the updated templates.

## Common Headers

```
Content-Type: application/json
Authorization: Bearer <token>
```

## Data Models

### User
```typescript
{
  id: string;
  email?: string;
  firstName?: string | null;
  lastName?: string | null;
  imageUrl?: string;
  createdAt?: string;      // ISO 8601 timestamp
  updatedAt?: string;      // ISO 8601 timestamp
}
```

### Category
```typescript
{
  id: string;              // CategoryId
  name: string;
  createdAt?: string;      // ISO 8601 timestamp
  updatedAt?: string;      // ISO 8601 timestamp
}
```

### Resource
```typescript
{
  id: string;
  categoryId: string;
  title: string;
  url: string;
  status: 'ongoing' | 'completed' | 'incomplete';  // ResourceStatus
  createdAt?: string;      // ISO 8601 timestamp
  updatedAt?: string;      // ISO 8601 timestamp
  targetResourceCompletionCount?: number;  // Target number of completions
  expirationDays?: number;  // Number of days until expiration
}
```

### ResourceCompletion
```typescript
{
  id: string;
  resourceId: string;
  date: string;            // 'YYYY-MM-DD' format
  createdAt?: string;      // ISO 8601 timestamp
  updatedAt?: string;      // ISO 8601 timestamp
}
```

## Endpoints

### Health Check
```http
GET /health
Response: 200 OK
{ "status": "healthy", "timestamp": "2026-01-26T12:00:00Z" }
```

### User Initialization

**Initialize New User**
```http
POST /users/:userId/initialize
Response: 201 Created (if initialized) or 200 OK (if already initialized)
{
  "success": true,
  "alreadyInitialized": false,
  "categoriesCreated": 2,
  "resourcesCreated": 2
}
```

This endpoint initializes a new user with default categories and resources from the `default_categories` and `default_resources` template tables. It is idempotent - calling it multiple times for the same user is safe and will return `alreadyInitialized: true` without creating duplicate data.

**Check Initialization Status**
```http
GET /users/:userId/initialize/status
Response: 200 OK
{
  "needsInitialization": true
}
```

Returns whether a user needs to be initialized (has no categories yet).

### Get User Data (Sync)
```http
GET /users/:userId/data
Response: 200 OK
{
  "categories": Category[],
  "resources": Resource[],
  "resourceCompletions": ResourceCompletion[]
}
```

Used for initial sync and periodic refresh.

### Categories

**List Categories**
```http
GET /users/:userId/categories
Response: 200 OK
[
  {
    "id": "cat_123",
    "name": "Strength Training",
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-01-01T00:00:00Z"
  }
]
```

**Create Category**
```http
POST /users/:userId/categories
Body: {
  "name": "Cardio"
}
Response: 201 Created
{
  "id": "cat_789",
  "name": "Cardio",
  "createdAt": "2026-01-26T12:00:00Z",
  "updatedAt": "2026-01-26T12:00:00Z"
}
```

**Update Category**
```http
PUT /categories/:categoryId
Body: {
  "name": "Updated Name"
}
Response: 200 OK
{
  "id": "cat_123",
  "name": "Updated Name",
  "createdAt": "2026-01-01T00:00:00Z",
  "updatedAt": "2026-01-26T12:00:00Z"
}
```

**Delete Category**
```http
DELETE /categories/:categoryId
Response: 204 No Content
```

**Cascade Behavior**: Deleting a category will also delete all resources under that category, and all resource completions under those resources.

### Resources

**List Resources**
```http
GET /users/:userId/resources
Response: 200 OK
[
  {
    "id": "res_123",
    "categoryId": "cat_456",
    "title": "Complete React Course",
    "url": "https://example.com/react-course",
    "status": "ongoing",
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-01-15T00:00:00Z",
    "targetResourceCompletionCount": 30,
    "expirationDays": 90
  }
]
```

**List Resources With Completions**
```http
GET /users/:userId/resources-with-completions
Response: 200 OK
[
  {
    "id": "res_123",
    "categoryId": "cat_456",
    "title": "Complete React Course",
    "url": "https://example.com/react-course",
    "status": "ongoing",
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-01-15T00:00:00Z",
    "targetResourceCompletionCount": 30,
    "expirationDays": 90,
    "completions": [
      {
        "id": "comp_123",
        "resourceId": "res_123",
        "date": "2026-01-26",
        "createdAt": "2026-01-26T10:30:00Z",
        "updatedAt": "2026-01-26T10:30:00Z"
      }
    ]
  }
]
```

**Create Resource**
```http
POST /users/:userId/resources
Body: {
  "categoryId": "cat_456",
  "title": "JavaScript Fundamentals",
  "url": "https://example.com/js-course",
  "status": "ongoing",
  "targetResourceCompletionCount": 20,
  "expirationDays": 60
}
Response: 201 Created
{
  "id": "res_789",
  "categoryId": "cat_456",
  "title": "JavaScript Fundamentals",
  "url": "https://example.com/js-course",
  "status": "ongoing",
  "createdAt": "2026-01-26T12:00:00Z",
  "updatedAt": "2026-01-26T12:00:00Z",
  "targetResourceCompletionCount": 20,
  "expirationDays": 60
}
```

**Update Resource**
```http
PUT /resources/:resourceId
Body: {
  "title": "Updated Course Title",
  "status": "completed",
  "targetResourceCompletionCount": 25
}
Response: 200 OK
{
  "id": "res_123",
  "categoryId": "cat_456",
  "title": "Updated Course Title",
  "url": "https://example.com/react-course",
  "status": "completed",
  "createdAt": "2026-01-01T00:00:00Z",
  "updatedAt": "2026-01-26T12:00:00Z",
  "targetResourceCompletionCount": 25,
  "expirationDays": 90
}
```

**Delete Resource**
```http
DELETE /resources/:resourceId
Response: 204 No Content
```

**Cascade Behavior**: Deleting a resource will also delete all resource completions under that resource.

### Resource Completions

**List Completions**
```http
GET /users/:userId/completions
Query params: ?startDate=2026-01-01&endDate=2026-01-31
Response: 200 OK
[
  {
    "id": "comp_123",
    "resourceId": "res_456",
    "date": "2026-01-26",
    "createdAt": "2026-01-26T10:30:00Z",
    "updatedAt": "2026-01-26T10:30:00Z"
  }
]
```

**Create Completion**
```http
POST /users/:userId/completions
Body: {
  "resourceId": "res_456",
  "date": "2026-01-26"
}
Response: 201 Created
{
  "id": "comp_abc",
  "resourceId": "res_456",
  "date": "2026-01-26",
  "createdAt": "2026-01-26T10:30:00Z",
  "updatedAt": "2026-01-26T10:30:00Z"
}
```

**Delete Completion**
```http
DELETE /completions/:completionId
Response: 204 No Content
```

## Error Responses

All error responses follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "Additional context"
    }
  }
}
```

### Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | GET/PUT operations |
| 201 | Created | POST operations |
| 204 | No Content | DELETE operations |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Valid token, insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |
| 503 | Service Unavailable | Server maintenance |

### Common Error Codes

```
VALIDATION_ERROR       - Invalid request data
AUTHENTICATION_ERROR   - Token missing or invalid
AUTHORIZATION_ERROR    - Insufficient permissions
NOT_FOUND             - Resource not found
CONFLICT              - Duplicate resource
RATE_LIMIT_EXCEEDED   - Too many requests
INTERNAL_ERROR        - Server error
SERVICE_UNAVAILABLE   - Service down
```

### Example Error Response

```http
POST /users/:userId/resources
Body: { "title": "", "url": "" }
Response: 400 Bad Request
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid resource data",
    "details": {
      "title": "Title is required and cannot be empty",
      "url": "URL is required and cannot be empty"
    }
  }
}
```

## Rate Limiting

```
Limit: 100 requests per minute per user
Header: X-RateLimit-Limit: 100
Header: X-RateLimit-Remaining: 95
Header: X-RateLimit-Reset: 1643200800
```

When limit exceeded:
```http
Response: 429 Too Many Requests
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Please try again later.",
    "details": {
      "retryAfter": 60
    }
  }
}
```

## Timeout Handling

Default timeout: 10 seconds (configurable via `API_TIMEOUT_MS`)

The adapter implements timeout handling:
```typescript
await Promise.race([
  fetchWithAuth(endpoint),
  new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Timeout')), 10000)
  )
]);
```

## Best Practices

1. **Always include auth token** - Use `useAuth().getToken()` 
2. **Handle errors gracefully** - Show user-friendly messages
3. **Implement retry logic** - For network errors and 5xx responses
4. **Use proper HTTP methods** - GET (read), POST (create), PUT (update), DELETE (remove)
5. **Validate before sending** - Check data on client side first
6. **Monitor rate limits** - Implement backoff if approaching limit
