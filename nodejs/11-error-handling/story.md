# Chapter 11: Error Handling — "Graceful Failures"

## The Story

Every system fails. A database goes down. A user sends invalid data. A file doesn't exist. The question isn't "will it fail?" — it's "will it fail GRACEFULLY or will it crash and burn?"

A server that crashes on any error is like a restaurant that closes permanently every time a dish gets sent back. A well-handled error is like the waiter saying "I'm sorry, we're out of that dish — can I suggest an alternative?"

---

## Types of Errors in Node.js

### 1. Operational Errors (expected — handle gracefully)
- User not found
- Invalid input
- Database connection timeout
- File not found

### 2. Programmer Errors (bugs — log and fix)
- `null.property` — reading property of null
- Wrong function arguments
- Typos in variable names

---

## Basic try/catch

```javascript
async function getUser(id) {
    try {
        const user = await User.findById(id);
        if (!user) throw new Error('User not found');
        return user;
    } catch (err) {
        console.error('getUser failed:', err.message);
        throw err; // re-throw so the caller can handle it
    }
}
```

---

## Custom Error Classes

```javascript
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
    }
}

class NotFoundError extends AppError {
    constructor(resource) {
        super(`${resource} not found`, 404);
    }
}

class ValidationError extends AppError {
    constructor(message) {
        super(message, 400);
    }
}

class UnauthorizedError extends AppError {
    constructor() {
        super('Authentication required', 401);
    }
}

// Usage
throw new NotFoundError('User');         // 404 User not found
throw new ValidationError('Email is required'); // 400
throw new UnauthorizedError();           // 401
```

---

## Express Error Handling Middleware

The most important pattern: **centralized error handling**.

```javascript
// In your routes, throw errors — DON'T handle them in every route
app.get('/users/:id', async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) throw new NotFoundError('User');
        res.json(user);
    } catch (err) {
        next(err);  // pass error to the centralized error handler
    }
});

// One error handler for ALL routes (must have 4 params!)
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        error: err.message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});
```

---

## Async Error Wrapper (Avoid Repetitive try/catch)

```javascript
// Utility function to wrap async route handlers
const catchAsync = (fn) => (req, res, next) => {
    fn(req, res, next).catch(next);
};

// Now your routes are clean — no try/catch everywhere!
app.get('/users/:id', catchAsync(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new NotFoundError('User');
    res.json(user);
}));
// If findById throws, catchAsync automatically calls next(err)
```

---

## Handling Unhandled Rejections and Exceptions

```javascript
// Catch unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection:', reason);
    // Graceful shutdown
    server.close(() => process.exit(1));
});

// Catch uncaught exceptions (synchronous errors)
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});
```

---

## Validation Errors Pattern

```javascript
function validateUser(body) {
    const errors = [];

    if (!body.name)          errors.push('name is required');
    if (!body.email)         errors.push('email is required');
    if (!body.email?.includes('@')) errors.push('email is invalid');
    if (!body.password)      errors.push('password is required');
    if (body.password?.length < 8) errors.push('password must be at least 8 characters');

    return errors;
}

app.post('/users', (req, res, next) => {
    const errors = validateUser(req.body);
    if (errors.length > 0) {
        return next(new ValidationError(errors.join(', ')));
    }
    // proceed to create...
});
```

---

## Key Takeaway

Good error handling means:
1. Use `try/catch` with `async/await`
2. Create custom error classes with status codes
3. Use one centralized error middleware in Express
4. Use `catchAsync` to avoid repetitive try/catch
5. Always handle unhandled rejections in production
6. Never expose stack traces to users in production
