# Chapter 9: REST API — "The Language of the Web"

## The Story

REST (Representational State Transfer) is not a technology — it's a **set of rules** for designing web APIs. Think of it like postal mail conventions: there are rules about how to address an envelope, what goes in the subject line, how to format the content. Without these conventions, every system would be different and nothing would work together.

REST conventions make your API predictable and understandable to anyone who's ever used a REST API before.

---

## The 4 HTTP Methods = 4 Operations

| HTTP Method | Operation | SQL Equivalent | Example |
|-------------|-----------|----------------|---------|
| GET | Read | SELECT | Get all users |
| POST | Create | INSERT | Create a user |
| PUT/PATCH | Update | UPDATE | Update a user |
| DELETE | Delete | DELETE | Delete a user |

This is **CRUD** — Create, Read, Update, Delete.

---

## RESTful URL Design

```
/users           — collection of users
/users/42        — a specific user (id=42)
/users/42/posts  — posts belonging to user 42

GET    /users        → get all users
GET    /users/42     → get user 42
POST   /users        → create new user
PUT    /users/42     → replace user 42 entirely
PATCH  /users/42     → partially update user 42
DELETE /users/42     → delete user 42
```

### Good URL naming:
- ✅ `/users` (plural noun)
- ✅ `/products/42/reviews`
- ❌ `/getUsers` (verbs in URLs — bad!)
- ❌ `/user` (singular — inconsistent)
- ❌ `/users/delete/42` (HTTP method already says DELETE)

---

## REST API Response Structure (Best Practices)

```javascript
// Success — single resource
{ "id": 1, "name": "Magesh", "email": "m@example.com" }

// Success — list
{
    "count": 3,
    "page": 1,
    "totalPages": 5,
    "data": [...]
}

// Created
HTTP 201 Created
{ "id": 4, "name": "New User" }

// Error
HTTP 404 Not Found
{ "error": "User with id 99 not found" }

// Validation error
HTTP 400 Bad Request
{ "error": "Validation failed", "details": ["name is required", "email is invalid"] }
```

---

## PUT vs PATCH

```javascript
// PUT — replace the ENTIRE resource (send all fields)
PUT /users/1
{ "name": "Updated Name", "email": "new@email.com", "role": "admin" }
// If you miss a field, it gets removed!

// PATCH — update ONLY the fields you send
PATCH /users/1
{ "name": "Updated Name" }
// email and role remain unchanged
```

**In practice: Use PATCH for updates — it's safer.**

---

## Query Parameters — Filtering, Sorting, Pagination

```
GET /users?role=admin              → filter by role
GET /users?name=magesh             → filter by name
GET /products?minPrice=100&maxPrice=500 → range filter
GET /users?sort=name               → sort by name
GET /users?sort=-createdAt         → sort descending (prefix with -)
GET /users?page=2&limit=10         → pagination
GET /users?fields=name,email       → select specific fields
```

---

## Complete REST API Pattern

```javascript
const express = require('express');
const router = express.Router();

// GET /products       — list all
router.get('/', getAllProducts);

// GET /products/:id   — get one
router.get('/:id', getProductById);

// POST /products      — create
router.post('/', validateProduct, createProduct);

// PATCH /products/:id — update
router.patch('/:id', updateProduct);

// DELETE /products/:id — delete
router.delete('/:id', deleteProduct);

module.exports = router;
```

---

## HTTP Status Codes for REST

```javascript
// Success
res.status(200).json(data);           // GET, PUT, PATCH success
res.status(201).json(created);        // POST success (created)
res.status(204).send();               // DELETE success (no body)

// Client Errors
res.status(400).json({ error });      // Bad request (validation)
res.status(401).json({ error });      // Not authenticated
res.status(403).json({ error });      // Not authorized
res.status(404).json({ error });      // Not found
res.status(409).json({ error });      // Conflict (duplicate)
res.status(422).json({ error });      // Unprocessable entity

// Server Errors
res.status(500).json({ error });      // Internal server error
```

---

## Key Takeaway

REST is a set of conventions: use nouns for URLs, HTTP methods for operations, proper status codes for responses, and consistent JSON structure. Master this and your APIs will be intuitive, predictable, and easy for any developer to use.
