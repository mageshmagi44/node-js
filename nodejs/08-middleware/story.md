# Chapter 8: Middleware — "Checkpoints on the Request Highway"

## The Story

Imagine a highway with **tollbooths** between the start and your destination. Every car (request) passes through each tollbooth before reaching the destination (route handler). Each tollbooth can:
- Let the car through (`next()`)
- Stop the car (send a response)
- Modify the car (add data to it)

Middleware in Express is exactly these tollbooths. Every request passes through middleware in order, and each middleware can inspect/modify the request, stop it, or pass it along.

---

## The Middleware Signature

```javascript
function myMiddleware(req, res, next) {
    // do something with req or res
    next();  // MUST call next() to pass to the next middleware/route
}
```

Three parameters:
- `req` — the request object (you can read AND add to it)
- `res` — the response object (you can send a response here to stop)
- `next` — call this to pass to the NEXT middleware in the chain

---

## The Middleware Chain

```
Request → middleware1 → middleware2 → middleware3 → Route Handler → Response
```

```javascript
app.use(logRequests);      // runs for ALL routes
app.use(parseJSON);        // runs for ALL routes
app.use(authenticate);     // runs for ALL routes

app.get('/users', getUsers); // only runs if all middleware called next()
```

---

## Types of Middleware

### 1. Application-level (runs for every request)
```javascript
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});
```

### 2. Route-level (runs only for specific routes)
```javascript
app.get('/admin', authenticate, (req, res) => {
    res.json({ admin: true });
});
// authenticate only runs for GET /admin
```

### 3. Built-in middleware (Express provides these)
```javascript
app.use(express.json());                 // parse JSON bodies
app.use(express.urlencoded({ extended: true })); // parse form data
app.use(express.static('public'));       // serve static files
```

### 4. Third-party middleware (from npm)
```javascript
const cors   = require('cors');
const morgan = require('morgan');

app.use(cors());             // enable CORS for all routes
app.use(morgan('dev'));      // log every request: GET /users 200 5ms
```

### 5. Error-handling middleware (4 parameters!)
```javascript
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: err.message });
});
```

---

## Real World Middleware Examples

### Logger
```javascript
function logger(req, res, next) {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
    });
    next();
}
```

### Auth Guard
```javascript
function authenticate(req, res, next) {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    // verify token... if valid:
    req.user = { id: 1, name: 'Magesh' };  // attach user to req
    next();
}
```

### Request Validator
```javascript
function validateUser(req, res, next) {
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: 'name and email required' });
    }
    next();
}

app.post('/users', validateUser, createUser); // validate before create
```

---

## Order Matters!

```javascript
app.use(logger);      // 1st: log
app.use(cors());      // 2nd: CORS headers
app.use(express.json()); // 3rd: parse body

// If you put express.json() AFTER your route, req.body will be undefined!
app.post('/users', (req, res) => {
    console.log(req.body); // only works if express.json() came BEFORE this
});
```

---

## Key Takeaway

Middleware is the backbone of Express. Every `app.use()` call adds a middleware to the chain. They execute in ORDER for every request. Use middleware for: logging, authentication, parsing, validation, rate limiting, CORS, and error handling. Without middleware, every route would need to handle all these concerns manually.
