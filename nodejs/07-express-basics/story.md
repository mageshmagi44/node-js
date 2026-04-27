# Chapter 7: Express.js — "The Web Framework That Makes Everything Easy"

## The Story

Remember Chapter 5's raw `http` server? You had to manually check `req.url`, `req.method`, parse JSON bodies, set headers on every response...

Express is like upgrading from a hammer and nails to a power drill. Same job, 10x faster, with better results.

Express gives you:
- Clean routing (`app.get('/users', ...)`)
- Automatic JSON parsing
- Middleware system
- Built-in error handling
- Massive ecosystem of plugins

---

## Setup

```bash
npm install express
```

---

## The Simplest Express Server

```javascript
const express = require('express');
const app = express();

app.use(express.json());  // automatically parse JSON bodies

app.get('/', (req, res) => {
    res.json({ message: 'Hello from Express!' });
});

app.listen(3000, () => {
    console.log('Server on http://localhost:3000');
});
```

Compare this to Chapter 5's 60-line raw http server. Express is cleaner, less code, more powerful.

---

## Routing — The Core of Express

```javascript
// Method-specific routes
app.get('/users',     (req, res) => { ... });  // GET
app.post('/users',    (req, res) => { ... });  // POST
app.put('/users/:id', (req, res) => { ... });  // PUT
app.delete('/users/:id', (req, res) => { ... }); // DELETE

// Any method
app.all('/health', (req, res) => res.json({ status: 'ok' }));
```

---

## Request Object (`req`) — What You Can Access

```javascript
app.get('/users/:id', (req, res) => {
    // Route parameters (:id)
    console.log(req.params.id);    // "42" (from /users/42)

    // Query string (?page=2&limit=10)
    console.log(req.query.page);   // "2"
    console.log(req.query.limit);  // "10"

    // Request headers
    console.log(req.headers['authorization']);

    // Request body (for POST/PUT — needs express.json() middleware)
    console.log(req.body);         // { name: "Magesh", email: "..." }

    // Client IP
    console.log(req.ip);
});
```

---

## Response Object (`res`) — What You Can Send Back

```javascript
// JSON response (most common for APIs)
res.json({ id: 1, name: 'Magesh' });

// With status code
res.status(201).json({ message: 'Created' });
res.status(404).json({ error: 'Not found' });

// Plain text
res.send('Hello World');

// Set status and send
res.status(204).send();  // No content

// Set headers
res.set('X-Custom', 'value');
res.set('Content-Type', 'application/json');

// Redirect
res.redirect('/new-url');
```

---

## Route Parameters

```javascript
// Single param
app.get('/users/:id', (req, res) => {
    const userId = req.params.id;
    res.json({ id: userId });
});

// Multiple params
app.get('/users/:userId/posts/:postId', (req, res) => {
    const { userId, postId } = req.params;
    res.json({ userId, postId });
});

// Optional param with query string
// GET /products?category=electronics&sort=price
app.get('/products', (req, res) => {
    const { category, sort } = req.query;
    res.json({ category, sort });
});
```

---

## Router — Organizing Routes

```javascript
// userRoutes.js
const router = require('express').Router();

router.get('/',    getAllUsers);
router.get('/:id', getUserById);
router.post('/',   createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;

// app.js
const userRoutes = require('./userRoutes');
app.use('/users', userRoutes);
// Now: GET /users, GET /users/:id, POST /users, etc.
```

---

## Key Takeaway

Express wraps Node's raw `http` module in a clean, powerful framework. You define routes with `app.get()`, `app.post()`, etc., and use `req`/`res` to handle requests and responses. It's the #1 Node.js framework and powers millions of APIs worldwide.
