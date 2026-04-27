// ============================================================
// CHAPTER 15: AUTHENTICATION (JWT + bcrypt)
// Run: npm install express mongoose bcryptjs jsonwebtoken dotenv
//      node example.js
// Requires MongoDB running
// ============================================================

require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

const app = express();
app.use(express.json());

const DB_URL    = process.env.DB_URL    || 'mongodb://localhost:27017/auth-demo';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

// ============================================================
// USER MODEL
// ============================================================
const userSchema = new mongoose.Schema({
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false }, // select:false — exclude from queries
    role:     { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Instance method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

// ============================================================
// JWT HELPERS
// ============================================================
function generateToken(user) {
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
}

// ============================================================
// AUTH MIDDLEWARE
// ============================================================
async function protect(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) return res.status(401).json({ error: 'User no longer exists' });
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Role-based authorization middleware
function authorize(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: `Role '${req.user.role}' is not allowed to perform this action`
            });
        }
        next();
    };
}

// ============================================================
// AUTH ROUTES
// ============================================================

// POST /auth/register
app.post('/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'name, email, and password are required' });
        }

        const exists = await User.findOne({ email });
        if (exists) return res.status(409).json({ error: 'Email already registered' });

        const user = await User.create({ name, email, password });
        const token = generateToken(user);

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /auth/login
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // .select('+password') because we set select:false on the field
        const user = await User.findOne({ email }).select('+password');
        if (!user) return res.status(401).json({ error: 'Invalid email or password' });

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid email or password' });

        const token = generateToken(user);
        res.json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// PROTECTED ROUTES
// ============================================================

// GET /profile — any authenticated user
app.get('/profile', protect, (req, res) => {
    res.json({ message: 'Your profile', user: req.user });
});

// GET /users — admin only
app.get('/users', protect, authorize('admin'), async (req, res) => {
    const users = await User.find().select('-password');
    res.json({ count: users.length, data: users });
});

// PATCH /profile — update own profile
app.patch('/profile', protect, async (req, res) => {
    const allowed = ['name'];  // only allow name update through this route
    const updates = {};
    allowed.forEach(field => { if (req.body[field]) updates[field] = req.body[field]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ message: 'Profile updated', user });
});

// ============================================================
// ERROR HANDLER
// ============================================================
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.message });
});

// ============================================================
// START
// ============================================================
mongoose.connect(DB_URL)
    .then(() => {
        app.listen(3000, () => {
            console.log('\n✅ Auth API at http://localhost:3000\n');
            console.log('Flow:');
            console.log('  1. POST /auth/register  { "name":"Magesh","email":"m@m.com","password":"pass123" }');
            console.log('  2. POST /auth/login     { "email":"m@m.com","password":"pass123" }');
            console.log('  3. Copy the token from response');
            console.log('  4. GET /profile         with header: Authorization: Bearer <token>');
            console.log('  5. GET /users           → 403 (not admin)');
        });
    })
    .catch(err => { console.error('MongoDB failed:', err.message); process.exit(1); });
