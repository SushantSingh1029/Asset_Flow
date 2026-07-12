# Asset Management API

## Endpoints

### `POST /api/assets`
Create a new asset.
**Permissions**: ADMIN, MANAGER
**Body**:
```json
{
  "name": "MacBook Pro M2",
  "category": "64b1f...",
  "department": "64b1a...",
  "purchaseCost": 2000,
  "condition": "EXCELLENT"
}
```

### `GET /api/assets`
Get list of assets with pagination and filtering.
**Permissions**: ADMIN, MANAGER, EMPLOYEE
**Query Params**: `page`, `limit`, `search`, `status`, `category`, `department`, `condition`, `warrantyExpiring`

### `GET /api/assets/:id`
Get asset details.
**Permissions**: ADMIN, MANAGER, EMPLOYEE

### `PUT /api/assets/:id`
Update an asset.
**Permissions**: ADMIN, MANAGER

### `DELETE /api/assets/:id`
Soft delete an asset.
**Permissions**: ADMIN

### `GET /api/assets/:id/history`
Get asset lifecycle history.
**Permissions**: ADMIN, MANAGER

### `POST /api/assets/:id/images`
Upload multiple images (multipart/form-data, max 5).
**Permissions**: ADMIN, MANAGER

### `POST /api/assets/:id/documents`
Upload multiple documents (multipart/form-data, max 5).
**Permissions**: ADMIN, MANAGER

### `GET /api/assets/export`
Export assets.
**Permissions**: ADMIN, MANAGER
**Query Params**: `format` (csv or xlsx)
