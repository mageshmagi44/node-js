# Chapter 14: CRUD Operations — "A Complete API with Real Database"

## The Story

This is where everything comes together. CRUD (Create, Read, Update, Delete) is the heart of every backend application. Whether you're building a social network, an e-commerce site, or a task manager — you're always doing CRUD.

This chapter builds a complete, production-like REST API that connects Express + MongoDB + Mongoose + error handling + environment variables — all working together.

---

## The Full Stack for One Resource

For a `Task` resource, you need:

```
routes/     taskRoutes.js     → defines URL paths
controllers/ taskController.js → handles request logic
models/     Task.js           → Mongoose schema/model
```

---

## The Task Model

```javascript
// models/Task.js
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: 100,
    },
    description: String,
    status: {
        type: String,
        enum: ['todo', 'in-progress', 'done'],
        default: 'todo',
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
    },
    dueDate: Date,
    completed: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
```

---

## The Controller

```javascript
// controllers/taskController.js
const Task = require('../models/Task');

// GET /tasks
exports.getAllTasks = async (req, res) => {
    const { status, priority, sort } = req.query;
    const filter = {};
    if (status)   filter.status = status;
    if (priority) filter.priority = priority;

    const tasks = await Task.find(filter).sort(sort || '-createdAt');
    res.json({ count: tasks.length, data: tasks });
};

// GET /tasks/:id
exports.getTask = async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
};

// POST /tasks
exports.createTask = async (req, res) => {
    const task = await Task.create(req.body);
    res.status(201).json(task);
};

// PATCH /tasks/:id
exports.updateTask = async (req, res) => {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
};

// DELETE /tasks/:id
exports.deleteTask = async (req, res) => {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.status(204).send();
};
```

---

## The Routes

```javascript
// routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/taskController');

router.route('/')
    .get(ctrl.getAllTasks)
    .post(ctrl.createTask);

router.route('/:id')
    .get(ctrl.getTask)
    .patch(ctrl.updateTask)
    .delete(ctrl.deleteTask);

module.exports = router;
```

---

## The App (Entry Point)

```javascript
// app.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

app.use('/tasks', require('./routes/taskRoutes'));

mongoose.connect(process.env.DB_URL)
    .then(() => app.listen(3000, () => console.log('Server on port 3000')))
    .catch(err => { console.error(err); process.exit(1); });
```

---

## Complete API Endpoints

```
GET    /tasks                  → all tasks
GET    /tasks?status=todo      → filtered tasks
GET    /tasks?sort=-createdAt  → sorted tasks
GET    /tasks/:id              → single task
POST   /tasks                  → create task
PATCH  /tasks/:id              → update task
DELETE /tasks/:id              → delete task
```

---

## Key Takeaway

A real CRUD API is Express + Mongoose + proper folder structure. Routes define the URLs. Controllers contain the logic. Models define the data shape. This separation (MVC pattern) keeps your code clean, testable, and maintainable as your application grows.
