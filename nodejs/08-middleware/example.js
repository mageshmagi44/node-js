// ============================================================
// CHAPTER 8: MIDDLEWARE
// Run: npm install express cors   then   node example.js
// ============================================================

const express = require('express');
const app = express();

// ============================================================
// CUSTOM MIDDLEWARE DEFINITIONS
// ============================================================

// --- 1. Logger middleware ---
function logger(req, res, next) {
    const start = Date.now();
    console.log(`→ ${req.method} ${req.url}`);
    res.on('finish', () => {
        const ms = Date.now() - start;
        console.log(`← ${req.method} ${req.url} [${res.statusCode}] ${ms}ms`);
    });
    next();  // pass to next middleware
}

// --- 2. Request ID middleware (adds unique ID to each request) ---
let requestCount = 0;
function addRequestId(req, res, next) {
    requestCount++;
    req.requestId = `req-${requestCount}`;
    res.setHeader('X-Request-Id', req.requestId);
    next();
}

// --- 3. Auth middleware ---
function authenticate(req, res, next) {
    const token = req.headers['x-auth-token'];
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    if (token !== 'secret-token-123') {
        return res.status(403).json({ error: 'Invalid token.' });
    }
    req.user = { id: 1, name: 'Magesh', role: 'admin' };  // attach to req
    next();
}

// --- 4. Validation middleware factory ---
function validateBody(...requiredFields) {
    return (req, res, next) => {
        const missing = requiredFields.filter(field => !req.body[field]);
        if (missing.length > 0) {
            return res.status(400).json({
                error: `Missing required fields: ${missing.join(', ')}`
            });
        }
        next();
    };
}

// --- 5. Rate limiter (simple, in-memory) ---
const requestCounts = {};
function rateLimiter(maxRequests = 5, windowMs = 60000) {
    return (req, res, next) => {
        const ip  = req.ip;
        const now = Date.now();

        if (!requestCounts[ip]) {
            requestCounts[ip] = { count: 0, resetAt: now + windowMs };
        }

        if (now > requestCounts[ip].resetAt) {
            requestCounts[ip] = { count: 0, resetAt: now + windowMs };
        }

        requestCounts[ip].count++;

        if (requestCounts[ip].count > maxRequests) {
            return res.status(429).json({ error: 'Too many requests. Slow down!' });
        }

        res.setHeader('X-RateLimit-Remaining', maxRequests - requestCounts[ip].count);
        next();
    };
}

// ============================================================
// REGISTER MIDDLEWARE (ORDER MATTERS!)
// ============================================================
app.use(express.json());   // 1. Parse JSON bodies
app.use(logger);           // 2. Log every request
app.use(addRequestId);     // 3. Add request ID
app.use(rateLimiter(100)); // 4. Rate limit (100 req/min)

// ============================================================
// ROUTES
// ============================================================

// Public route — no auth needed
app.get('/', (req, res) => {
    res.json({
        message: 'Middleware demo API',
        requestId: req.requestId
    });
});

// Public route
app.get('/public', (req, res) => {
    res.json({ message: 'Anyone can access this', requestId: req.requestId });
});

// Protected route — authenticate middleware applied to this route only
app.get('/protected', authenticate, (req, res) => {
    res.json({
        message: `Hello ${req.user.name}! You are authenticated.`,
        user: req.user,
        requestId: req.requestId
    });
});

// Route with validation middleware
app.post(
    '/users',
    validateBody('name', 'email'),  // validation runs first
    (req, res) => {
        res.status(201).json({
            message: 'User created',
            user: req.body,
            requestId: req.requestId
        });
    }
);

// Route with BOTH auth + validation
app.post(
    '/admin/users',
    authenticate,                           // must be logged in
    validateBody('name', 'email', 'role'),  // must have all fields
    (req, res) => {
        res.status(201).json({ message: 'Admin created user', data: req.body });
    }
);

// ============================================================
// ERROR HANDLING MIDDLEWARE (must be LAST, has 4 params)
// ============================================================
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: `${req.method} ${req.url} not found` });
});

app.listen(3000, () => {
    console.log('\n✅ Middleware demo server at http://localhost:3000');
    console.log('\nTest these:');
    console.log('  GET  /             — public, no auth');
    console.log('  GET  /protected    — needs header: x-auth-token: secret-token-123');
    console.log('  POST /users        — needs body: { "name": "X", "email": "x@x.com" }');
    console.log('  POST /users        — without body → 400 validation error');
});
