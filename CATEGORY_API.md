# Category Management API

This document describes the REST API endpoints for Category Management.

## Base URL
`/api/categories`

## Standard Response Format
Follows the standard `{ success, message, data, errors }` format.

---

## 1. Create Category
**URL:** `/`  
**Method:** `POST`  
**Auth Required:** Yes (Admin)

**Request Body:**
```json
{
  "name": "Laptops",
  "description": "Company Laptops",
  "assetPrefix": "LAP",
  "depreciationYears": 3,
  "parentCategory": null
}
```

---

## 2. Get Categories
**URL:** `/`  
**Method:** `GET`  
**Auth Required:** Yes (Admin)

**Query Parameters:**
- `search`: Filter by name or assetPrefix
- `parentCategory`: Filter by parent category ID
- `isActive`: 'true' or 'false'
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Field to sort by
- `sortOrder`: 'asc' or 'desc'

---

## 3. Get Category By ID
**URL:** `/:id`  
**Method:** `GET`  
**Auth Required:** Yes (Admin)

---

## 4. Update Category
**URL:** `/:id`  
**Method:** `PUT`  
**Auth Required:** Yes (Admin)

**Request Body:**
Allows updating `name`, `description`, `assetPrefix`, `depreciationYears`, `parentCategory`, `isActive`.

---

## 5. Soft Delete Category
**URL:** `/:id`  
**Method:** `DELETE`  
**Auth Required:** Yes (Admin)
