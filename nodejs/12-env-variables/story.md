# Chapter 12: Environment Variables — "Secrets That Stay Secret"

## The Story

Imagine you're building an app and your database password is `db_password_123`. If you hardcode it in your code and push to GitHub — **everyone on the internet can see your password**.

Environment variables are the solution. They live OUTSIDE your code in a `.env` file (which is never committed to git) or in your server's environment. Your code reads them at runtime, so the actual secrets never touch your source code.

---

## The Problem with Hardcoding

```javascript
// ❌ BAD — these are in your code that goes to GitHub
const DB_URL  = 'mongodb://admin:password123@myserver.com/mydb';
const JWT_KEY = 'my-super-secret-key-abc123';
const API_KEY = 'sk-live-1234567890abcdef';

// When you push this to GitHub → your database is compromised!
```

---

## The Solution — `.env` File

Create a `.env` file in your project root:

```
PORT=3000
NODE_ENV=development

DB_URL=mongodb://localhost:27017/myapp
DB_NAME=myapp

JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password

CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

**Add `.env` to `.gitignore`** — it NEVER goes to git:
```
# .gitignore
node_modules/
.env
*.log
```

---

## Using `dotenv` Package

```bash
npm install dotenv
```

```javascript
// Load .env at the VERY TOP of your entry file (index.js)
require('dotenv').config();

// Now process.env has all your .env variables
const PORT     = process.env.PORT     || 3000;
const DB_URL   = process.env.DB_URL;
const JWT_KEY  = process.env.JWT_SECRET;

console.log(PORT);   // 3000
console.log(DB_URL); // mongodb://localhost:27017/myapp
```

---

## Best Practices

### 1. Always provide defaults
```javascript
const PORT     = process.env.PORT     || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const DB_URL   = process.env.DB_URL   || 'mongodb://localhost/devdb';
```

### 2. Validate required variables at startup
```javascript
const required = ['JWT_SECRET', 'DB_URL', 'EMAIL_PASS'];
const missing  = required.filter(key => !process.env[key]);

if (missing.length > 0) {
    console.error('Missing required environment variables:', missing.join(', '));
    process.exit(1);  // don't start the server with missing config
}
```

### 3. Create a config module
```javascript
// config/index.js
require('dotenv').config();

module.exports = {
    port:    parseInt(process.env.PORT) || 3000,
    env:     process.env.NODE_ENV || 'development',
    db: {
        url:  process.env.DB_URL,
        name: process.env.DB_NAME || 'myapp',
    },
    jwt: {
        secret:  process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
    isDev:  process.env.NODE_ENV === 'development',
    isProd: process.env.NODE_ENV === 'production',
};

// Usage anywhere:
const config = require('./config');
console.log(config.port);       // 3000
console.log(config.db.url);     // mongodb://...
console.log(config.jwt.secret); // your-secret
```

---

## Different Environments

```
.env               — loaded by default
.env.development   — for development
.env.production    — for production
.env.test          — for tests
.env.example       — COMMITTED to git (shows which vars are needed, no real values)
```

`.env.example` (safe to commit):
```
PORT=
NODE_ENV=
DB_URL=
JWT_SECRET=
EMAIL_USER=
EMAIL_PASS=
```

---

## process.env — Built-in, No Setup

Even without `dotenv`, you can set environment variables when running:

```bash
# Set on command line
PORT=8080 NODE_ENV=production node app.js

# Set in npm scripts
"start": "NODE_ENV=production node app.js"
"dev":   "NODE_ENV=development nodemon app.js"
```

---

## Key Takeaway

Never hardcode secrets (passwords, API keys, connection strings) in your code. Use `.env` files + `dotenv` package. Always add `.env` to `.gitignore`. Create a centralized `config` module so environment variables are validated and typed in one place. Share `.env.example` with your team so they know what variables to set.
