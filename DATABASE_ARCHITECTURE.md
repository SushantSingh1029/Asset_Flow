# Database Architecture: AssetFlow ERP

This document outlines the core Mongoose schemas and relationships that power AssetFlow.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    DEPARTMENT ||--o{ USER : "has"
    DEPARTMENT ||--o{ ASSET : "owns"
    DEPARTMENT ||--o{ AUDIT : "audited via"
    
    USER ||--o{ ASSET_ALLOCATION : "assigned to"
    USER ||--o{ ASSET_ALLOCATION : "allocated by"
    USER ||--o{ TRANSFER_REQUEST : "requested by / from / to"
    USER ||--o{ BOOKING : "requests"
    USER ||--o{ MAINTENANCE : "assigned to repair"
    USER ||--o{ AUDIT : "created by / assigned auditor"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ ACTIVITY_LOG : "performs action"
    
    CATEGORY ||--o{ CATEGORY : "parent category"
    CATEGORY ||--o{ ASSET : "categorizes"

    ASSET ||--o| ASSET_ALLOCATION : "current allocation"
    ASSET ||--o{ ASSET_ALLOCATION : "allocation history"
    ASSET ||--o{ TRANSFER_REQUEST : "transferred"
    ASSET ||--o{ BOOKING : "booked"
    ASSET ||--o{ MAINTENANCE : "undergoes"

    ASSET {
        ObjectId _id
        String assetId UK
        String name
        ObjectId category FK
        ObjectId department FK
        String status
        ObjectId currentAllocation FK
    }

    USER {
        ObjectId _id
        String employeeId UK
        String email UK
        String role
        ObjectId department FK
    }

    DEPARTMENT {
        ObjectId _id
        String name UK
        String code UK
        ObjectId manager FK
    }

    CATEGORY {
        ObjectId _id
        String name UK
        ObjectId parentCategory FK
    }

    ASSET_ALLOCATION {
        ObjectId _id
        ObjectId asset FK
        ObjectId allocatedTo FK
        ObjectId allocatedBy FK
        String status
    }

    TRANSFER_REQUEST {
        ObjectId _id
        ObjectId asset FK
        ObjectId fromUser FK
        ObjectId toUser FK
        String status
    }

    BOOKING {
        ObjectId _id
        ObjectId asset FK
        ObjectId requestedBy FK
        String status
    }

    MAINTENANCE {
        ObjectId _id
        ObjectId asset FK
        ObjectId assignedTo FK
        String status
    }

    AUDIT {
        ObjectId _id
        String auditId UK
        ObjectId createdBy FK
        ObjectId department FK
        String status
    }

    NOTIFICATION {
        ObjectId _id
        ObjectId user FK
        String title
        String message
        Boolean isRead
    }

    ACTIVITY_LOG {
        ObjectId _id
        ObjectId user FK
        String targetModel
        ObjectId targetId
        String action
    }
```

## Relationships Explained

1. **User and Department (1:N & 1:1)**
   - A `User` belongs to one `Department`.
   - A `Department` can have multiple Users.
   - A `Department` has one `User` acting as the `manager`.

2. **Category (Self-Referencing 1:N)**
   - A `Category` can have a `parentCategory` (which is another Category ID). This allows for deep hierarchical structures (e.g., Electronics -> Laptops -> MacBooks).

3. **Asset and Category (1:N)**
   - An `Asset` belongs to exactly one `Category`.

4. **Asset and Department (1:N)**
   - An `Asset` is owned by exactly one `Department`.

5. **Asset and Allocation (1:N)**
   - An `Asset` can have multiple `Allocation` records over its lifetime.
   - The `Asset` model holds a `currentAllocation` reference for quick lookups of its current state, avoiding expensive aggregation queries.
   - `Allocation` tracks `allocatedTo` (User) and `allocatedBy` (User).

6. **Asset and TransferRequest / Booking / Maintenance (1:N)**
   - Lifecycle operations on an Asset generate multiple tracking records.
   - TransferRequests link the Asset, the `fromUser`, the `toUser`, and the `requestedBy` User.
   - Bookings link the Asset and the `requestedBy` User for a specific date range.
   - Maintenance records link the Asset and an optional `assignedTo` User (Technician).

7. **Audit (1:N)**
   - An `Audit` is initiated by a `User` (`createdBy`), targets a specific `Department`, and can have multiple `assignedAuditors` (Users).

8. **Notification (1:N)**
   - A `Notification` belongs to a single `User`. 

9. **ActivityLog (Polymorphic)**
   - Tracks audit trails globally. It references the `User` performing the action.
   - Uses a Polymorphic approach (`targetModel` and `targetId`) to link the log entry to *any* document in the database (Asset, User, Allocation, etc.).

## Indexing Strategy
- **Unique Indexes:** `User.email`, `User.employeeId`, `Department.name`, `Department.code`, `Category.name`, `Asset.assetId`, `Audit.auditId`.
- **Query Optimizations:** Foreign keys and frequent filter fields (`status`, `isRead`, `createdAt`) are indexed (e.g., `Asset.status`, `Notification.user`, `ActivityLog.targetModel`).
