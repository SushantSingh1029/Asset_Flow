# Transfer Management API

## Endpoints

### `GET /api/transfers`
Get list of transfer requests.
**Query Params**: `page`, `limit`, `status`
**Permissions**: Authenticated Users

### `POST /api/transfers/request`
Request an asset transfer to another user.
**Body**:
```json
{
  "assetId": "64b1f...",
  "toUser": "64b1a...",
  "reason": "Moving to another team"
}
```

### `PUT /api/transfers/:id/approve`
Approve a transfer request.
**Permissions**: ADMIN, MANAGER

### `PUT /api/transfers/:id/reject`
Reject a transfer request.
**Permissions**: ADMIN, MANAGER
**Body**:
```json
{
  "reason": "Transfer not authorized"
}
```
