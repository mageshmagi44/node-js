// ============================================================
// CHAPTER 5: HTTP MODULE
// Build a server from scratch — no Express!
// Run: node example.js
// Test: open http://localhost:3000 in browser
//       or use: curl http://localhost:3000/users
// ============================================================

const http = require('http');
const url  = require('url');

// In-memory data (simulating a database)
let users = [
    { id: 1, name: 'Magesh', email: 'magesh@example.com' },
    { id: 2, name: 'Ravi',   email: 'ravi@example.com' },
    { id: 3, name: 'Priya',  email: 'priya@example.com' },
];

// Helper: parse request body
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try { resolve(body ? JSON.parse(body) : {}); }
            catch (e) { reject(new Error('Invalid JSON')); }
        });
    });
}

// Helper: send JSON response
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data, null, 2));
}

// Create the server
const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname  = parsedUrl.pathname;
    const method    = req.method;

    console.log(`[${new Date().toISOString()}] ${method} ${pathname}`);

    // --- Route: GET / ---
    if (pathname === '/' && method === 'GET') {
        return sendJSON(res, 200, {
            message: 'Welcome to the Node.js HTTP API',
            routes: ['GET /users', 'GET /users/:id', 'POST /users', 'DELETE /users/:id']
        });
    }

    // --- Route: GET /users ---
    if (pathname === '/users' && method === 'GET') {
        return sendJSON(res, 200, users);
    }

    // --- Route: GET /users/:id ---
    const userIdMatch = pathname.match(/^\/users\/(\d+)$/);
    if (userIdMatch && method === 'GET') {
        const id   = parseInt(userIdMatch[1]);
        const user = users.find(u => u.id === id);
        if (!user) return sendJSON(res, 404, { error: `User ${id} not found` });
        return sendJSON(res, 200, user);
    }

    // --- Route: POST /users ---
    if (pathname === '/users' && method === 'POST') {
        try {
            const body    = await parseBody(req);
            const newUser = { id: users.length + 1, ...body };
            users.push(newUser);
            return sendJSON(res, 201, newUser);
        } catch (err) {
            return sendJSON(res, 400, { error: err.message });
        }
    }

    // --- Route: DELETE /users/:id ---
    if (userIdMatch && method === 'DELETE') {
        const id  = parseInt(userIdMatch[1]);
        const idx = users.findIndex(u => u.id === id);
        if (idx === -1) return sendJSON(res, 404, { error: `User ${id} not found` });
        users.splice(idx, 1);
        return sendJSON(res, 200, { message: `User ${id} deleted` });
    }

    // --- 404 fallback ---
    sendJSON(res, 404, { error: `Route ${method} ${pathname} not found` });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`\n✅ Server running at http://localhost:${PORT}`);
    console.log('\nTest these routes:');
    console.log(`  GET    http://localhost:${PORT}/`);
    console.log(`  GET    http://localhost:${PORT}/users`);
    console.log(`  GET    http://localhost:${PORT}/users/1`);
    console.log(`  POST   http://localhost:${PORT}/users   (body: {"name":"Test","email":"t@t.com"})`);
    console.log(`  DELETE http://localhost:${PORT}/users/1`);
    console.log('\nPress Ctrl+C to stop.\n');
});
