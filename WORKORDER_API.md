# Work Order API

## Endpoints

### `GET /api/maintenance/work-orders`
Retrieves a paginated list of all Work Orders.

### `POST /api/maintenance/requests/:id/work-order`
Creates a Work Order for an approved Maintenance Request (Requires Admin/Asset Manager).

### `PUT /api/maintenance/work-orders/:id/assign`
Assigns a Technician to a Work Order (Requires Admin/Asset Manager).

### `PUT /api/maintenance/work-orders/:id/status`
Updates the status of a Work Order. Can also accept `actualCost`, `actualHours`, and `resolutionNotes`. Supported transitions: `START_WORK`, `WAIT_PARTS`, `QUALITY_CHECK`, `COMPLETE`, `CLOSE`.
