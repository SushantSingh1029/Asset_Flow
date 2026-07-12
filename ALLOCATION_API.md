# Allocation Management API

## Endpoints

### `GET /api/allocations`
Get list of allocations.
**Query Params**: `page`, `limit`, `status`
**Permissions**: Authenticated Users

### `POST /api/allocations/request`
Request an asset allocation.
**Body**:
```json
{
  "assetId": "64b1f...",
  "allocatedTo": "64b1a...",
  "notes": "Need for project X",
  "expectedReturnDate": "2024-12-31"
}
```

### `PUT /api/allocations/:id/approve/dept`
Approve an allocation request at the department level.
**Permissions**: ADMIN, MANAGER

### `PUT /api/allocations/:id/approve/manager`
Approve an allocation request at the manager level (Finalizes Allocation).
**Permissions**: ADMIN, MANAGER

### `PUT /api/allocations/:id/reject`
Reject an allocation request.
**Permissions**: ADMIN, MANAGER
**Body**:
```json
{
  "reason": "Not enough inventory"
}
```

### `POST /api/allocations/:id/return/request`
Request to return an allocated asset.
**Body**:
```json
{
  "returnNotes": "Finished project early"
}
```

### `PUT /api/allocations/:id/return/approve`
Approve a return request and close the allocation.
**Permissions**: ADMIN, MANAGER
**Body**:
```json
{
  "conditionUpdate": "GOOD" // Optional condition update
}
```
