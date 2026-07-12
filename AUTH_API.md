# Authentication API Documentation

This document describes the REST API endpoints for the Authentication and Authorization module in AssetFlow.

## Base URL
`/api/auth`

## Standard Response Format
All successful responses return a 200/201 status code and the following JSON structure:
```json
{
  "success": true,
  "message": "Action successful",
  "data": { ... },
  "errors": null
}
```

Failed responses return a 4xx/5xx status code and the following JSON structure:
```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "errors": ["Specific error detail"]
}
```

---

## 1. Register User
**URL:** `/register`  
**Method:** `POST`  
**Auth Required:** No (If missing, defaults to `EMPLOYEE` role. `ADMIN` token required to create an `ADMIN` user).  

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "StrongP@ssword1",
  "role": "EMPLOYEE" // Optional
}
```

**Response (201 Created):** Returns user object.

---

## 2. Login
**URL:** `/login`  
**Method:** `POST`  
**Auth Required:** No

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "StrongP@ssword1"
}
```

**Response (200 OK):** 
Returns user object and Access Token. Also sets a `refreshToken` as an HTTP-only Secure cookie.
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "eyJ..."
  },
  "errors": null
}
```

---

## 3. Logout
**URL:** `/logout`  
**Method:** `POST`  
**Auth Required:** Yes (Access Token)

**Response (200 OK):** 
Invalidates the refresh token in the database and clears the HTTP-only cookie.

---

## 4. Refresh Token
**URL:** `/refresh`  
**Method:** `POST`  
**Auth Required:** No (Relies on the `refreshToken` HTTP-only cookie)

**Response (200 OK):**
Rotates the tokens. Sets a new `refreshToken` cookie and returns a new Access Token.
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJ..."
  },
  "errors": null
}
```

---

## 5. Get Current User
**URL:** `/me`  
**Method:** `GET`  
**Auth Required:** Yes (Access Token)

**Response (200 OK):** Returns the authenticated user object.

---

## 6. Change Password
**URL:** `/change-password`  
**Method:** `POST`  
**Auth Required:** Yes (Access Token)

**Request Body:**
```json
{
  "oldPassword": "CurrentPassword1!",
  "newPassword": "NewStrongP@ssword2"
}
```

**Response (200 OK):** 
Changes password, logs user out globally (invalidates refresh tokens), and clears the cookie. User must log in again.

---

## 7. Forgot Password
**URL:** `/forgot-password`  
**Method:** `POST`  
**Auth Required:** No

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Response (200 OK):** 
Generates a reset token and sends a mock email with the reset link.

---

## 8. Reset Password
**URL:** `/reset-password/:token`  
**Method:** `POST`  
**Auth Required:** No

**Request Body:**
```json
{
  "password": "NewStrongP@ssword3"
}
```

**Response (200 OK):** 
Resets the password, invalidates the reset token, invalidates refresh tokens. User can log in with new password.
