# Entity Relationship Diagram (ERD)

AssetFlow leverages a NoSQL structure, but relationships are strictly enforced via Mongoose ObjectIds and Application-Level joins (Aggregation Pipelines).

```mermaid
erDiagram
    User ||--o{ Department : "manages (HeadOfDepartment)"
    User ||--o{ Asset : "allocatedTo"
    User ||--o{ Booking : "bookedBy"
    User ||--o{ MaintenanceRequest : "reportedBy"
    User ||--o{ AuditCampaign : "createdBy"
    
    Department ||--o{ Asset : "owns"
    Department ||--o{ BookingResource : "manages"
    
    Category ||--o{ Asset : "categorizes"
    
    Asset ||--o{ MaintenanceRequest : "has"
    Asset ||--o{ AuditItem : "auditedIn"
    
    BookingResource ||--o{ Booking : "reservedBy"
    
    AuditCampaign ||--o{ AuditItem : "contains"
    User ||--o{ AuditItem : "verifiedBy"
```

## Core Collections

### Users
The central actor. Differentiated by Role (`Admin`, `Manager`, `Employee`). Contains authentication logic.

### Assets
The core entity. Holds physical information, financial values (purchase cost), location, and `status` (`AVAILABLE`, `ALLOCATED`, `MAINTENANCE`, `RETIRED`). Managed by the Workflow Engine.

### BookingResources
Conference rooms, projectors, or fleet vehicles. They have availability status and working hours.

### Bookings
Time-series reservations for `BookingResources`. Prevents double-booking via time overlaps validation.

### MaintenanceRequests
Tickets raised against Assets. Can spawn complete Work Orders for Technicians. Updates the parent Asset state to `MAINTENANCE`.

### AuditCampaigns
High-level campaigns instructing users to physically verify existence of Assets.
