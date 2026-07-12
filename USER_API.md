# User Management API

This document describes the REST API endpoints for User Management.

## Base URL
`/api/users`

## Standard Response Format
Follows the standard `{ success, message, data, errors }` format.

---

## 1. Create User
**URL:** `/`  
**Method:** `POST`  
**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "StrongP@ssword1",
  "role": "EMPLOYEE",
  "department": "60d5ec49c1b9b41a94254b11",
  "phone": "+1234567890",
  "designation": "Software Engineer"
}
```

---

## 2. Get Users
**URL:** `/`  
**Method:** `GET`  
**Auth Required:** Yes (Admin)

**Query Parameters:**
- `search`: Filter by name, email, employeeId
- `role`: Filter by role
- `department`: Filter by department ID
- `isActive`: 'true' or 'false'
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Field to sort by
- `sortOrder`: 'asc' or 'desc'

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "data": [{ ... }],
    "meta": { "total": 100, "page": 1, "limit": 10, "totalPages": 10 }
  }
}
```

---

## 3. Get User By ID
**URL:** `/:id`  
**Method:** `GET`  
**Auth Required:** Yes (Admin)

---

## 4. Update User
**URL:** `/:id`  
**Method:** `PUT`  
**Auth Required:** Yes (Admin)

**Request Body:**
Allows updating any field except `password`.

---

## 5. Soft Delete User
**URL:** `/:id`  
**Method:** `DELETE`  
**Auth Required:** Yes (Admin)

---

## 6. Reset User Password
**URL:** `/:id/reset-password`  
**Method:** `PATCH`  
**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "password": "NewStrongP@ssword1"
}
```

---

## 7. Upload Avatar
**URL:** `/:id/avatar`  
**Method:** `POST`  
**Auth Required:** Yes (Admin)
**Content-Type:** `multipart/form-data`
