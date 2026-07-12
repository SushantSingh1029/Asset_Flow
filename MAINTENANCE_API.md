# Maintenance API

## Endpoints

### `GET /api/maintenance/requests`
Retrieves paginated list of all maintenance requests.

### `POST /api/maintenance/requests`
Creates a new maintenance request for an asset.

### `PUT /api/maintenance/requests/:id/approve`
Approves a maintenance request (Requires Admin/Asset Manager).

### `PUT /api/maintenance/requests/:id/reject`
Rejects a maintenance request (Requires Admin/Asset Manager).
