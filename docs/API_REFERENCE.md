# API Reference

AssetFlow implements a robust REST API layer, comprehensively documented using Swagger (OpenAPI 3.0 specification).

## Accessing the Documentation
When the server is running locally, navigate to:
`http://localhost:5000/api/docs`

This provides an interactive Swagger UI to test and explore all endpoints.

## Core Namespaces

### Authentication (`/api/auth`)
- `POST /api/auth/login`: Authenticate and receive Access & Refresh Tokens.
- `POST /api/auth/register`: Create a new user (Admin only).
- `POST /api/auth/refresh-token`: Refresh expired access token.

### Master Data (`/api/departments`, `/api/categories`, `/api/users`)
Standard CRUD endpoints. Secured by RBAC middleware (`role: ['ADMIN', 'MANAGER']`).

### Asset Management (`/api/assets`)
- `GET /api/assets`: Paginated list of physical assets with filtering.
- `POST /api/assets`: Register new asset.
- `GET /api/assets/:id/timeline`: Retrieve the lifecycle timeline array for the asset.
- `POST /api/assets/:id/allocations`: Allocate asset to user (Triggers workflow).

### Reservations (`/api/bookings`, `/api/resources`)
- `GET /api/resources`: Fetch bookable resources.
- `POST /api/bookings`: Create a reservation. Checks temporal overlaps and capacity constraints.

### Maintenance (`/api/maintenance`)
- `POST /api/maintenance/request`: Employee reports an issue.
- `PUT /api/maintenance/:id/status`: Manager assigns to technician or resolves ticket.

### Physical Audit (`/api/audit`)
- `POST /api/audit/campaigns`: Initiate an enterprise audit.
- `POST /api/audit/verify/:assetId`: Scan QR and mark asset as VERIFIED. Automatically updates campaign progress.

## Response Format
AssetFlow uses a standardized `ResponseBuilder` for consistent JSON returns:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Validation Error",
  "details": ["Field 'email' is required"]
}
```
