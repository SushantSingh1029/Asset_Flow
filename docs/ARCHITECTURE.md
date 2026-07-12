# AssetFlow Architecture

## Overview
AssetFlow is a production-grade Enterprise Resource Planning (ERP) platform designed for physical asset management, resource booking, maintenance work orders, and compliance auditing. 

It is built as a highly scalable, event-driven, real-time single-page application using the MERN stack (MongoDB, Express, React, Node.js).

## High-Level Architecture
AssetFlow adheres strictly to the N-Tier Architecture model to ensure separation of concerns, scalability, and maintainability.

### 1. Presentation Layer (Frontend)
- **Framework**: React 18+ (Vite for fast bundling).
- **Routing**: React Router DOM (v6).
- **State Management**: React Context API (Auth, Socket).
- **UI Components**: Tailwind CSS, Lucide React (icons), Recharts (analytics dashboards), React Hot Toast (notifications).
- **Performance**: Lazy loading and Code Splitting (React.lazy, Suspense).

### 2. Application Layer (Backend)
- **Server Environment**: Node.js + Express.js.
- **Controller-Service-Repository Pattern**: 
  - *Controllers*: Handle HTTP request parsing, input validation (Joi), and response construction (ResponseBuilder).
  - *Services*: Contain pure business logic and transaction management.
  - *Repositories*: Abstract away Mongoose syntax. All database operations go through the `BaseRepository` interface.
- **Workflow Engine**: A state-machine-driven engine (`WorkflowRegistry`, `WorkflowState`, `WorkflowTransition`) orchestrating asset allocations, transfers, and maintenance lifecycles.
- **Event Dispatcher**: Decouples side-effects. Controllers invoke Services, Services emit events, and `EventDispatcher` handles asynchronous cross-module operations (like Audit Completion updating Asset states).
- **Real-Time Engine**: Socket.IO singleton instance (`SocketService`) that listens to the Event Dispatcher and broadcasts changes to subscribed UI clients.

### 3. Data Layer (Database)
- **Primary Database**: MongoDB (Mongoose ODM).
- **Caching & Rate Limiting**: Redis (via ioredis).
- **Transactions**: MongoDB Sessions are utilized for multi-document operations (e.g., Asset Allocations) to guarantee ACID compliance.

## Key Design Patterns
1. **Singleton Pattern**: Used for `WorkflowEngine`, `EventDispatcher`, and `SocketService`.
2. **Repository Pattern**: `BaseRepository` ensures standardized CRUD operations.
3. **Strategy/State Pattern**: Assets flow through complex lifecycles using defined `WorkflowState` objects.
4. **Observer Pattern**: Modules subscribe to system-wide events via `EventDispatcher` without tight coupling.

## Security Controls
- **Authentication**: JWT (JSON Web Tokens) with short-lived access tokens and HttpOnly refresh tokens.
- **Authorization**: Role-Based Access Control (RBAC) middleware verifying roles against route scopes.
- **Transport Security**: Helmet.js for secure HTTP headers.
- **DDoS Mitigation**: `express-rate-limit` caching request frequencies.
