# Department Management API

This document describes the REST API endpoints for Department Management.

## Base URL
`/api/departments`

## Standard Response Format
Follows the standard `{ success, message, data, errors }` format.

---

## 1. Create Department
**URL:** `/`  
**Method:** `POST`  
**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "name": "Information Technology",
  "code": "IT",
  "description": "IT Department",
  "manager": "60d5ec49c1b9b41a94254b11",
  "assetManager": "60d5ec49c1b9b41a94254b11",
  "parentDepartment": null
}
```

---

## 2. Get Departments
**URL:** `/`  
**Method:** `GET`  
**Auth Required:** Yes (Admin)

**Query Parameters:**
- `search`: Filter by name or code
- `isActive`: 'true' or 'false'
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Field to sort by
- `sortOrder`: 'asc' or 'desc'

---

## 3. Get Department By ID
**URL:** `/:id`  
**Method:** `GET`  
**Auth Required:** Yes (Admin)

---

## 4. Update Department
**URL:** `/:id`  
**Method:** `PUT`  
**Auth Required:** Yes (Admin)

**Request Body:**
Allows updating `name`, `code`, `description`, `manager`, `assetManager`, `parentDepartment`, `isActive`.

---

## 5. Soft Delete Department
**URL:** `/:id`  
**Method:** `DELETE`  
**Auth Required:** Yes (Admin)
