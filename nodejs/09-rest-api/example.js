// ============================================================
// CHAPTER 9: REST API
// Complete RESTful API with filtering, sorting, pagination
// Run: npm install express   then   node example.js
// ============================================================

const express = require('express');
const app = express();

app.use(express.json());

// ============================================================
// IN-MEMORY DATABASE
// ============================================================
let products = [
    { id: 1, name: 'Laptop',     price: 50000, category: 'electronics', stock: 10 },
    { id: 2, name: 'iPhone',     price: 79999, category: 'electronics', stock: 5  },
    { id: 3, name: 'Desk',       price: 8000,  category: 'furniture',   stock: 20 },
    { id: 4, name: 'Chair',      price: 4500,  category: 'furniture',   stock: 15 },
    { id: 5, name: 'Headphones', price: 3000,  category: 'electronics', stock: 30 },
];
let nextId = 6;

// ============================================================
// ROUTES — /products
// ============================================================

// GET /products — list with filtering, sorting, pagination
app.get('/products', (req, res) => {
    let result = [...products];

    // Filter by category
    if (req.query.category) {
        result = result.filter(p => p.category === req.query.category);
    }

    // Filter by price range
    if (req.query.minPrice) result = result.filter(p => p.price >= Number(req.query.minPrice));
    if (req.query.maxPrice) result = result.filter(p => p.price <= Number(req.query.maxPrice));

    // Search by name
    if (req.query.search) {
        const q = req.query.search.toLowerCase();
        result = result.filter(p => p.name.toLowerCase().includes(q));
    }

    // Sort (sort=price or sort=-price for descending)
    if (req.query.sort) {
        const sortField = req.query.sort.replace('-', '');
        const sortDir   = req.query.sort.startsWith('-') ? -1 : 1;
        result.sort((a, b) => (a[sortField] > b[sortField] ? 1 : -1) * sortDir);
    }

    // Pagination
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || result.length;
    const start = (page - 1) * limit;
    const paginated = result.slice(start, start + limit);

    res.json({
        total: result.length,
        page,
        limit,
        totalPages: Math.ceil(result.length / limit),
        data: paginated
    });
});

// GET /products/:id — get one
app.get('/products/:id', (req, res) => {
    const id      = parseInt(req.params.id);
    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ error: `Product ${id} not found` });
    }
    res.json(product);
});

// POST /products — create
app.post('/products', (req, res) => {
    const { name, price, category, stock } = req.body;

    // Validate required fields
    if (!name || price === undefined || !category) {
        return res.status(400).json({ error: 'name, price, and category are required' });
    }

    if (typeof price !== 'number' || price < 0) {
        return res.status(400).json({ error: 'price must be a non-negative number' });
    }

    const newProduct = { id: nextId++, name, price, category, stock: stock ?? 0 };
    products.push(newProduct);

    res.status(201).json(newProduct);
});

// PATCH /products/:id — partial update
app.patch('/products/:id', (req, res) => {
    const id    = parseInt(req.params.id);
    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `Product ${id} not found` });
    }

    // Prevent changing the id
    const { id: _, ...updates } = req.body;
    products[index] = { ...products[index], ...updates };

    res.json(products[index]);
});

// PUT /products/:id — full replacement
app.put('/products/:id', (req, res) => {
    const id    = parseInt(req.params.id);
    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `Product ${id} not found` });
    }

    const { name, price, category, stock } = req.body;
    if (!name || price === undefined || !category) {
        return res.status(400).json({ error: 'PUT requires all fields: name, price, category' });
    }

    products[index] = { id, name, price, category, stock: stock ?? 0 };
    res.json(products[index]);
});

// DELETE /products/:id
app.delete('/products/:id', (req, res) => {
    const id    = parseInt(req.params.id);
    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `Product ${id} not found` });
    }

    products.splice(index, 1);
    res.status(204).send();  // 204 No Content — success but no body
});

app.listen(3000, () => {
    console.log('\n✅ REST API at http://localhost:3000\n');
    console.log('Test queries:');
    console.log('  GET /products');
    console.log('  GET /products?category=electronics');
    console.log('  GET /products?minPrice=5000&maxPrice=80000');
    console.log('  GET /products?sort=-price');
    console.log('  GET /products?page=1&limit=2');
    console.log('  GET /products/1');
    console.log('  POST   /products  { "name":"Tablet","price":25000,"category":"electronics" }');
    console.log('  PATCH  /products/1  { "price": 45000 }');
    console.log('  DELETE /products/1');
});
