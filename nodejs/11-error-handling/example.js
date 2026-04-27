// ============================================================
// CHAPTER 11: ERROR HANDLING
// Run: npm install express   then   node example.js
// ============================================================

const express = require('express');
const app = express();
app.use(express.json());

// ============================================================
// CUSTOM ERROR CLASSES
// ============================================================
class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

class NotFoundError extends AppError {
    constructor(resource = 'Resource') {
        super(`${resource} not found`, 404);
    }
}

class ValidationError extends AppError {
    constructor(message) {
        super(message, 400);
    }
}

class UnauthorizedError extends AppError {
    constructor(message = 'Authentication required') {
        super(message, 401);
    }
}

class ConflictError extends AppError {
    constructor(message) {
        super(message, 409);
    }
}

// ============================================================
// ASYNC WRAPPER — eliminates try/catch from every route
// ============================================================
const catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// ============================================================
// VALIDATION HELPER
// ============================================================
function validateUserInput(body) {
    const errors = [];
    if (!body.name)                       errors.push('name is required');
    if (!body.email)                      errors.push('email is required');
    if (body.email && !body.email.includes('@')) errors.push('email is invalid');
    if (!body.password)                   errors.push('password is required');
    if (body.password && body.password.length < 6) errors.push('password must be at least 6 chars');
    return errors;
}

// ============================================================
// IN-MEMORY DATA
// ============================================================
let users = [
    { id: 1, name: 'Magesh', email: 'magesh@example.com' },
    { id: 2, name: 'Ravi',   email: 'ravi@example.com'   },
];
let nextId = 3;

// ============================================================
// ROUTES — using catchAsync so no try/catch in each route
// ============================================================

app.get('/users', catchAsync(async (req, res) => {
    // Simulate async operation
    await new Promise(r => setTimeout(r, 10));
    res.json(users);
}));

app.get('/users/:id', catchAsync(async (req, res) => {
    const id   = parseInt(req.params.id);
    const user = users.find(u => u.id === id);
    if (!user) throw new NotFoundError('User');
    res.json(user);
}));

app.post('/users', catchAsync(async (req, res) => {
    // Validate input
    const errors = validateUserInput(req.body);
    if (errors.length > 0) throw new ValidationError(errors.join('; '));

    // Check duplicate
    const exists = users.find(u => u.email === req.body.email);
    if (exists) throw new ConflictError('Email already registered');

    const newUser = { id: nextId++, name: req.body.name, email: req.body.email };
    users.push(newUser);
    res.status(201).json(newUser);
}));

// Route that simulates a server error
app.get('/crash', catchAsync(async (req, res) => {
    throw new Error('Something went terribly wrong!');
}));

// Route with auth check
app.get('/protected', catchAsync(async (req, res) => {
    const token = req.headers['x-token'];
    if (!token) throw new UnauthorizedError();
    if (token !== 'valid-token') throw new UnauthorizedError('Invalid token');
    res.json({ message: 'You are authenticated!' });
}));

// ============================================================
// 404 HANDLER (for unknown routes)
// ============================================================
app.use((req, res, next) => {
    next(new NotFoundError(`Route ${req.method} ${req.url}`));
});

// ============================================================
// CENTRALIZED ERROR HANDLER (must be last, 4 params!)
// ============================================================
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const isDev = process.env.NODE_ENV === 'development';

    console.error(`[${err.name}] ${err.message}`);

    res.status(statusCode).json({
        error:   err.message,
        type:    err.name,
        ...(isDev && { stack: err.stack })  // only show stack in development
    });
});

// ============================================================
// GLOBAL UNHANDLED ERRORS
// ============================================================
process.on('unhandledRejection', (reason) => {
    console.error('UNHANDLED REJECTION:', reason);
    // In production: gracefully close server, then exit
});

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
    process.exit(1);
});

app.listen(3000, () => {
    console.log('\n✅ Error handling demo at http://localhost:3000\n');
    console.log('Test these routes:');
    console.log('  GET /users           → success');
    console.log('  GET /users/1         → found');
    console.log('  GET /users/99        → 404 NotFoundError');
    console.log('  POST /users {}       → 400 ValidationError');
    console.log('  POST /users {"name":"X","email":"x@x.com","password":"abc123"} → 201');
    console.log('  GET /crash           → 500 server error');
    console.log('  GET /protected       → 401 UnauthorizedError');
    console.log('  GET /protected (with header x-token: valid-token) → 200');
});
