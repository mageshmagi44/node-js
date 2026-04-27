# Node.js Backend Mastery — Complete Learning Path

Learn Node.js backend from zero to hero. Each folder has:
- `story.md` — A story-style explanation with real-world analogies
- `example.js` — Runnable code demonstrating the concept

---

## Learning Path (Follow In Order)

| # | Topic | Folder | Key Concept |
|---|-------|--------|-------------|
| 1 | What is Node.js | `01-what-is-nodejs/` | Event loop, V8 engine, non-blocking I/O |
| 2 | Modules (CommonJS) | `02-modules/` | require, module.exports, organizing code |
| 3 | Built-in Modules | `03-builtin-modules/` | fs, path, os, events overview |
| 4 | File System | `04-file-system/` | Read, write, append, delete files |
| 5 | HTTP Module | `05-http-module/` | Build a server from scratch, no framework |
| 6 | NPM & package.json | `06-npm-package/` | Dependencies, scripts, versioning |
| 7 | Express.js Basics | `07-express-basics/` | Framework, routing, request/response |
| 8 | Middleware | `08-middleware/` | Custom, built-in, and third-party middleware |
| 9 | REST API | `09-rest-api/` | GET, POST, PUT, DELETE with Express |
| 10 | Async / Promises | `10-async-promises/` | Callbacks → Promises → async/await |
| 11 | Error Handling | `11-error-handling/` | try/catch, Express error middleware |
| 12 | Environment Variables | `12-env-variables/` | dotenv, process.env, config management |
| 13 | MongoDB & Mongoose | `13-mongodb-mongoose/` | Database connection, schemas, models |
| 14 | CRUD Operations | `14-crud-operations/` | Create, Read, Update, Delete with MongoDB |
| 15 | Authentication (JWT) | `15-authentication/` | Register, login, protect routes with JWT |
| 16 | MVC Architecture | `16-mvc-architecture/` | Real project structure: routes/controllers/models |

---

## How to Run Examples

```bash
# Install Node.js from nodejs.org first

# Run any example
node 01-what-is-nodejs/example.js

# For Express examples — install dependencies first
cd 07-express-basics
npm install
node example.js
```

---

## Quick Reference

```javascript
// Modules
const fs = require('fs');
const path = require('path');

// Express server
const express = require('express');
const app = express();
app.use(express.json());

app.get('/users', (req, res) => res.json({ users: [] }));
app.post('/users', (req, res) => res.json(req.body));

app.listen(3000, () => console.log('Server on port 3000'));

// Async/await
async function getData() {
    try {
        const data = await fetchSomething();
        return data;
    } catch (err) {
        console.error(err);
    }
}

// Mongoose model
const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({ name: String, email: String });
const User = mongoose.model('User', UserSchema);
```
