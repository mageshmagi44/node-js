// ============================================================
// CHAPTER 7: EXPRESS.JS BASICS
// Run: npm install express   then   node example.js
// Test: http://localhost:3000
// ============================================================

const express = require('express');
const app = express();

// --- Built-in Middleware ---
app.use(express.json());               // parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // parse form data

// --- In-memory data ---
let users = [
    { id: 1, name: 'Magesh', email: 'magesh@example.com', role: 'admin' },
    { id: 2, name: 'Ravi',   email: 'ravi@example.com',   role: 'user'  },
    { id: 3, name: 'Priya',  email: 'priya@example.com',  role: 'user'  },
];
let nextId = 4;

// ============================================================
// ROUTES
// ============================================================

// --- GET / — home route ---
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Express API!',
        routes: [
            'GET  /users',
            'GET  /users/:id',
            'GET  /users/search?name=xxx',
            'POST /users',
            'PUT  /users/:id',
            'DELETE /users/:id',
        ]
    });
});

// --- GET /users — get all users (with optional query filter) ---
app.get('/users', (req, res) => {
    const { role, name } = req.query;

    let result = [...users];

    if (role)  result = result.filter(u => u.role === role);
    if (name)  result = result.filter(u => u.name.toLowerCase().includes(name.toLowerCase()));

    res.json({
        count: result.length,
        users: result
    });
});

// --- GET /users/:id — get single user ---
app.get('/users/:id', (req, res) => {
    const id   = parseInt(req.params.id);
    const user = users.find(u => u.id === id);

    if (!user) {
        return res.status(404).json({ error: `User with id ${id} not found` });
    }

    res.json(user);
});

// --- POST /users — create a user ---
app.post('/users', (req, res) => {
    const { name, email, role } = req.body;

    // Basic validation
    if (!name || !email) {
        return res.status(400).json({ error: 'name and email are required' });
    }

    // Check duplicate email
    const exists = users.find(u => u.email === email);
    if (exists) {
        return res.status(409).json({ error: 'Email already exists' });
    }

    const newUser = { id: nextId++, name, email, role: role || 'user' };
    users.push(newUser);

    res.status(201).json(newUser);
});

// --- PUT /users/:id — update a user ---
app.put('/users/:id', (req, res) => {
    const id    = parseInt(req.params.id);
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `User ${id} not found` });
    }

    // Merge existing user with new data
    users[index] = { ...users[index], ...req.body };

    res.json(users[index]);
});

// --- DELETE /users/:id — delete a user ---
app.delete('/users/:id', (req, res) => {
    const id    = parseInt(req.params.id);
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `User ${id} not found` });
    }

    const deleted = users.splice(index, 1)[0];
    res.json({ message: `User "${deleted.name}" deleted successfully` });
});

// --- 404 handler — must be LAST ---
app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.url} not found` });
});

// --- Start server ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n✅ Express server running at http://localhost:${PORT}`);
    console.log('\nTest with these URLs:');
    console.log(`  GET    http://localhost:${PORT}/users`);
    console.log(`  GET    http://localhost:${PORT}/users/1`);
    console.log(`  GET    http://localhost:${PORT}/users?role=admin`);
    console.log(`  POST   http://localhost:${PORT}/users  { "name": "Test", "email": "t@t.com" }`);
    console.log(`  PUT    http://localhost:${PORT}/users/1  { "name": "Updated" }`);
    console.log(`  DELETE http://localhost:${PORT}/users/3`);
    console.log('\nCtrl+C to stop\n');
});
