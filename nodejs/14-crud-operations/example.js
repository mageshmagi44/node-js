// ============================================================
// CHAPTER 14: CRUD OPERATIONS — Complete API with MongoDB
// Run: npm install express mongoose
//      Then: node example.js
// Requires MongoDB running locally or Atlas connection string
// ============================================================

require('dotenv').config();
const express    = require('express');
const mongoose   = require('mongoose');

const app = express();
app.use(express.json());

const DB_URL = process.env.DB_URL || 'mongodb://localhost:27017/tasks-demo';

// ============================================================
// MODEL
// ============================================================
const taskSchema = new mongoose.Schema({
    title: {
        type:     String,
        required: [true, 'Title is required'],
        trim:     true,
        maxlength: [100, 'Title too long'],
    },
    description: { type: String, trim: true },
    status: {
        type:    String,
        enum:    ['todo', 'in-progress', 'done'],
        default: 'todo',
    },
    priority: {
        type:    String,
        enum:    ['low', 'medium', 'high'],
        default: 'medium',
    },
    dueDate:   Date,
    completed: { type: Boolean, default: false },
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);

// ============================================================
// ASYNC WRAPPER
// ============================================================
const catchAsync = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// ============================================================
// ROUTES
// ============================================================

// GET /tasks — list with filter, sort, pagination
app.get('/tasks', catchAsync(async (req, res) => {
    const { status, priority, search, sort, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status)   filter.status = status;
    if (priority) filter.priority = priority;
    if (search)   filter.title = { $regex: search, $options: 'i' };  // case-insensitive

    const sortOrder = sort || '-createdAt';
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [tasks, total] = await Promise.all([
        Task.find(filter).sort(sortOrder).limit(parseInt(limit)).skip(skip),
        Task.countDocuments(filter),
    ]);

    res.json({
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        data: tasks,
    });
}));

// GET /tasks/stats — summary counts
app.get('/tasks/stats', catchAsync(async (req, res) => {
    const stats = await Task.aggregate([
        {
            $group: {
                _id:   '$status',
                count: { $sum: 1 },
            }
        }
    ]);

    const result = { todo: 0, 'in-progress': 0, done: 0, total: 0 };
    stats.forEach(s => { result[s._id] = s.count; result.total += s.count; });

    res.json(result);
}));

// GET /tasks/:id — single task
app.get('/tasks/:id', catchAsync(async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
}));

// POST /tasks — create
app.post('/tasks', catchAsync(async (req, res) => {
    const task = await Task.create(req.body);
    res.status(201).json(task);
}));

// PATCH /tasks/:id — partial update
app.patch('/tasks/:id', catchAsync(async (req, res) => {
    // Prevent updating _id
    delete req.body._id;

    // If marking as done, set completed: true automatically
    if (req.body.status === 'done') req.body.completed = true;

    const task = await Task.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
}));

// DELETE /tasks/:id
app.delete('/tasks/:id', catchAsync(async (req, res) => {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.status(204).send();
}));

// DELETE /tasks — delete all (for testing)
app.delete('/tasks', catchAsync(async (req, res) => {
    const result = await Task.deleteMany({});
    res.json({ message: `Deleted ${result.deletedCount} tasks` });
}));

// ============================================================
// ERROR HANDLER
// ============================================================
app.use((err, req, res, next) => {
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({ error: 'Validation failed', details: messages });
    }
    if (err.name === 'CastError') {
        return res.status(400).json({ error: `Invalid ID: ${err.value}` });
    }
    if (err.code === 11000) {
        return res.status(409).json({ error: 'Duplicate value' });
    }
    res.status(err.statusCode || 500).json({ error: err.message });
});

// ============================================================
// START SERVER
// ============================================================
mongoose.connect(DB_URL)
    .then(() => {
        console.log('✅ MongoDB connected');
        app.listen(3000, () => {
            console.log('✅ Task API at http://localhost:3000\n');
            console.log('Endpoints:');
            console.log('  GET    /tasks');
            console.log('  GET    /tasks/stats');
            console.log('  GET    /tasks?status=todo&priority=high');
            console.log('  GET    /tasks?search=bug&sort=-createdAt');
            console.log('  GET    /tasks/:id');
            console.log('  POST   /tasks  { "title": "Fix bug", "priority": "high" }');
            console.log('  PATCH  /tasks/:id  { "status": "done" }');
            console.log('  DELETE /tasks/:id');
        });
    })
    .catch(err => {
        console.error('❌ MongoDB failed:', err.message);
        process.exit(1);
    });
