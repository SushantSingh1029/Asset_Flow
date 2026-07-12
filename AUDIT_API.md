# Audit API

## Endpoints

### `GET /api/audit/campaigns`
Retrieves a paginated list of all Audit Campaigns.

### `GET /api/audit/campaigns/:id`
Retrieves a single Audit Campaign by ID.

### `GET /api/audit/campaigns/:id/items`
Retrieves a paginated list of all Audit Items associated with a campaign.

### `POST /api/audit/campaigns`
Creates a new Audit Campaign and generates corresponding AuditItems. (Requires Admin/Asset Manager)

### `PUT /api/audit/campaigns/:id/assign`
Assigns an auditor to a campaign. (Requires Admin/Asset Manager)

### `PUT /api/audit/campaigns/:id/action`
Progresses the campaign lifecycle. Accepts `{ action: "START" | "COMPLETE" | "CLOSE" }`.

### `PUT /api/audit/campaigns/:id/verify`
Marks an individual AuditItem as verified, missing, damaged, misplaced, or retired.

### `GET /api/audit/campaigns/:id/export/pdf`
Downloads a PDF report of the audit campaign.

### `GET /api/audit/campaigns/:id/export/excel`
Downloads an Excel report of the audit campaign.
