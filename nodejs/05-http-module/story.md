# Chapter 5: HTTP Module — "Building a Server From Scratch"

## The Story

Before Express, before any framework, there was just `http`. It's the raw engine of every Node.js web server.

Think of it like building a house from raw concrete and bricks vs. using prefabricated panels. `http` is raw bricks. Express (Chapter 7) is the prefabricated panels. You MUST understand the raw `http` module first — because Express is just a wrapper around it.

---

## How the Web Works (Quick)

```
Browser                         Node.js Server
  │                                   │
  │── GET /users HTTP/1.1 ──────────→│  ← Request (req)
  │                                   │  ← Server processes
  │← HTTP/1.1 200 OK ←───────────────│  ← Response (res)
  │   Content-Type: application/json  │
  │   [{"id":1,"name":"Magesh"}]      │
```

---

## Creating the Simplest Server

```javascript
const http = require('http');

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Hello, World!');
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
```

Visit `http://localhost:3000` in your browser → you see "Hello, World!"

---

## The Request Object (`req`)

```javascript
const server = http.createServer((req, res) => {
    console.log('Method: ', req.method);   // GET, POST, PUT, DELETE
    console.log('URL:    ', req.url);      // /users, /products?id=1
    console.log('Headers:', req.headers);  // host, content-type, etc.
});
```

---

## The Response Object (`res`)

```javascript
// Set status and headers
res.writeHead(200, {
    'Content-Type': 'application/json',
    'X-Custom-Header': 'myvalue'
});

// Send body and finish
res.end(JSON.stringify({ message: 'Success' }));
```

---

## Routing by URL

```javascript
const http = require('http');

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');

    if (req.url === '/' && req.method === 'GET') {
        res.writeHead(200);
        res.end(JSON.stringify({ message: 'Home page' }));

    } else if (req.url === '/users' && req.method === 'GET') {
        res.writeHead(200);
        res.end(JSON.stringify([{ id: 1, name: 'Magesh' }]));

    } else if (req.url === '/about' && req.method === 'GET') {
        res.writeHead(200);
        res.end(JSON.stringify({ app: 'MyAPI', version: '1.0' }));

    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Route not found' }));
    }
});

server.listen(3000);
```

---

## Parsing POST Request Body

```javascript
const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/data') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();  // collect chunks
        });

        req.on('end', () => {
            const parsed = JSON.parse(body);
            console.log('Received:', parsed);
            res.writeHead(200);
            res.end(JSON.stringify({ received: parsed }));
        });
    }
});
```

---

## Why This Matters

Understanding raw `http`:
- Helps you debug Express apps
- Helps you understand what middleware does
- Lets you understand `req.body`, `req.params`, `req.query` in Express
- Express's `req` and `res` are just ENHANCED versions of `http`'s `req` and `res`

---

## HTTP Status Codes — Quick Reference

| Code | Meaning | When to Use |
|------|---------|------------|
| 200 | OK | Successful GET/PUT |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Not logged in |
| 403 | Forbidden | Logged in but no permission |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Something crashed |

---

## Key Takeaway

The `http` module is the bedrock of every Node.js web server. It gives you a raw `req`/`res` pair and a `listen()` call. Everything you do in Express is built on top of this. Understanding it makes you a better Node.js developer.
