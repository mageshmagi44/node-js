# Chapter 13: MongoDB & Mongoose — "Your Database Layer"

## The Story

Until now, your data lived in memory (`let users = [...]`). Restart the server — data gone. That's useless for a real app.

MongoDB is a **NoSQL database** that stores data as JSON-like documents (not rows and columns like SQL). It's the most popular database for Node.js backends.

Mongoose is the **ODM (Object Document Mapper)** that connects Node.js to MongoDB, adds schemas, validation, and makes database operations clean and simple.

---

## MongoDB Concepts

| MongoDB | SQL Equivalent | Description |
|---------|---------------|-------------|
| Database | Database | Container for collections |
| Collection | Table | Group of documents |
| Document | Row | A single record (JSON) |
| Field | Column | A property of a document |
| `_id` | Primary Key | Auto-generated unique ID |

```javascript
// A MongoDB document looks like this:
{
    "_id": "507f1f77bcf86cd799439011",
    "name": "Magesh",
    "email": "magesh@example.com",
    "age": 25,
    "address": {
        "city": "Chennai",
        "pincode": 600001
    },
    "tags": ["developer", "nodejs"],
    "createdAt": "2024-01-15T10:30:00Z"
}
```

---

## Setup

```bash
npm install mongoose
```

You also need MongoDB running. Options:
1. **MongoDB Atlas** (free cloud): mongodb.net
2. **Local**: Install MongoDB Community Server

---

## Connecting to MongoDB

```javascript
const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log('MongoDB connected');
    } catch (err) {
        console.error('Connection failed:', err.message);
        process.exit(1);
    }
}

connectDB();
```

---

## Schema — Defining Your Data Shape

```javascript
const { Schema, model } = require('mongoose');

const userSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: 2,
        maxlength: 50,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    age: {
        type: Number,
        min: 0,
        max: 120,
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator'],
        default: 'user',
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    tags: [String],  // array of strings
    address: {
        city: String,
        pincode: Number,
    },
}, {
    timestamps: true,  // auto-adds createdAt and updatedAt
});

const User = model('User', userSchema);
```

---

## CRUD Operations with Mongoose

### Create
```javascript
// Create one
const user = await User.create({ name: 'Magesh', email: 'magesh@example.com' });

// Or using new + save
const user = new User({ name: 'Magesh', email: 'magesh@example.com' });
await user.save();
```

### Read
```javascript
// Find all
const users = await User.find();

// Find with filter
const admins = await User.find({ role: 'admin' });

// Find one
const user = await User.findOne({ email: 'magesh@example.com' });

// Find by ID
const user = await User.findById('507f1f77bcf86cd799439011');

// Select specific fields (projection)
const users = await User.find().select('name email -_id');

// Sort, limit, skip (pagination)
const page1 = await User.find()
    .sort({ createdAt: -1 })  // newest first
    .limit(10)
    .skip(0);
```

### Update
```javascript
// Find and update (returns updated document)
const updated = await User.findByIdAndUpdate(
    id,
    { name: 'New Name' },
    { new: true, runValidators: true }
);

// Update many
await User.updateMany({ role: 'user' }, { isActive: false });
```

### Delete
```javascript
await User.findByIdAndDelete(id);
await User.deleteMany({ isActive: false });
```

---

## Mongoose Middleware (Hooks)

```javascript
// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// After delete, clean up related data
userSchema.post('findOneAndDelete', async function(doc) {
    if (doc) await Post.deleteMany({ user: doc._id });
});
```

---

## Key Takeaway

MongoDB stores data as flexible JSON documents. Mongoose adds structure with Schemas, validation, and hooks. Together they give you a type-safe, validated, powerful database layer for your Node.js backend.
