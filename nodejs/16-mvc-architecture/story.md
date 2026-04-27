# Chapter 16: MVC Architecture — "Organizing a Real Project"

## The Story

Imagine building a city. If you just build randomly — houses, offices, roads all mixed together — it becomes a chaotic mess. Instead, cities have zones: residential zone, commercial zone, industrial zone. Everything in its place.

MVC (Model-View-Controller) is the zoning law for your Node.js backend:

- **Model** = the data layer (Mongoose schemas, database operations)
- **View** = what you send back (JSON responses for APIs)
- **Controller** = the logic layer (handles requests, calls models, returns views)
- **Routes** = the street signs (maps URLs to controllers)

---

## The Folder Structure

```
my-backend/
├── config/
│   ├── db.js              ← database connection
│   └── index.js           ← all env config
├── controllers/
│   ├── authController.js  ← login, register, logout
│   ├── userController.js  ← user CRUD logic
│   └── postController.js  ← post CRUD logic
├── middleware/
│   ├── auth.js            ← protect, authorize
│   ├── errorHandler.js    ← centralized error handler
│   └── validate.js        ← request validation
├── models/
│   ├── User.js            ← User schema & model
│   └── Post.js            ← Post schema & model
├── routes/
│   ├── authRoutes.js      ← /auth/login, /auth/register
│   ├── userRoutes.js      ← /users, /users/:id
│   └── postRoutes.js      ← /posts, /posts/:id
├── utils/
│   ├── AppError.js        ← custom error class
│   └── catchAsync.js      ← async wrapper
├── .env                   ← environment variables (gitignored)
├── .env.example           ← template (committed to git)
├── .gitignore
├── app.js                 ← Express app setup
├── server.js              ← start the server
└── package.json
```

---

## The Request Lifecycle

```
Request
   ↓
server.js (listens on port)
   ↓
app.js (middleware: cors, json, morgan)
   ↓
routes/userRoutes.js (matches URL + method)
   ↓
middleware/auth.js (if protected route)
   ↓
controllers/userController.js (business logic)
   ↓
models/User.js (database operation)
   ↓
Response sent back
```

---

## app.js — The Express App

```javascript
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');

const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/auth',  authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

// 404 Handler
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error Handler (must be last)
app.use(errorHandler);

module.exports = app;
```

---

## server.js — The Entry Point

```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT   = process.env.PORT || 3000;
const DB_URL = process.env.DB_URL;

mongoose.connect(DB_URL)
    .then(() => {
        console.log('MongoDB connected');
        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        // Graceful shutdown
        process.on('SIGTERM', () => {
            server.close(() => {
                mongoose.disconnect();
                process.exit(0);
            });
        });
    })
    .catch(err => {
        console.error('DB connection failed:', err.message);
        process.exit(1);
    });
```

---

## Real API Design — URL Patterns

```
POST   /api/auth/register    ← create account
POST   /api/auth/login       ← get token
GET    /api/auth/me          ← get my profile

GET    /api/users            ← admin: list all users
GET    /api/users/:id        ← get any user (admin or self)
PATCH  /api/users/:id        ← update user
DELETE /api/users/:id        ← admin only

GET    /api/posts            ← public: all posts
GET    /api/posts/:id        ← public: single post
POST   /api/posts            ← authenticated: create post
PATCH  /api/posts/:id        ← owner only: edit post
DELETE /api/posts/:id        ← owner or admin: delete post
```

---

## Key Takeaway

MVC architecture separates concerns: Models know about data, Controllers know about business logic, Routes know about URLs. This separation means:
- **Easy to test** — mock the model, test the controller
- **Easy to maintain** — change the database without touching routes
- **Easy to scale** — add new features without breaking existing ones

This is the architecture used in production by real companies. Master it and you can contribute to any Node.js project.
