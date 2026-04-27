// ============================================================
// CHAPTER 16: MVC ARCHITECTURE — Complete Mini Project
// Everything in ONE file to show the pattern clearly.
// In a real project, each section goes in its own file.
// Run: npm install express mongoose bcryptjs jsonwebtoken dotenv cors morgan
//      node example.js
// ============================================================

require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

// ============================================================
// CONFIG  (normally: config/index.js)
// ============================================================
const config = {
    port:      parseInt(process.env.PORT) || 3000,
    dbUrl:     process.env.DB_URL || 'mongodb://localhost:27017/mvc-demo',
    jwtSecret: process.env.JWT_SECRET || 'dev-secret',
};

// ============================================================
// MODELS  (normally: models/User.js, models/Post.js)
// ============================================================
const userSchema = new mongoose.Schema({
    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role:     { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

userSchema.methods.comparePassword = function(plain) {
    return bcrypt.compare(plain, this.password);
};

const User = mongoose.model('User', userSchema);

const postSchema = new mongoose.Schema({
    title:   { type: String, required: true },
    content: { type: String, required: true },
    author:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tags:    [String],
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

// ============================================================
// UTILS  (normally: utils/AppError.js, utils/catchAsync.js)
// ============================================================
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
    }
}

const catchAsync = fn => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// ============================================================
// MIDDLEWARE  (normally: middleware/auth.js)
// ============================================================
const protect = catchAsync(async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) throw new AppError('No token. Please log in.', 401);
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = await User.findById(decoded.id);
    if (!req.user) throw new AppError('User no longer exists', 401);
    next();
});

const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role))
        return next(new AppError('Access denied', 403));
    next();
};

// ============================================================
// CONTROLLERS  (normally: controllers/*.js)
// ============================================================

// Auth Controller
const authController = {
    register: catchAsync(async (req, res) => {
        const { name, email, password } = req.body;
        if (!name || !email || !password)
            throw new AppError('name, email, password required', 400);

        if (await User.findOne({ email }))
            throw new AppError('Email already in use', 409);

        const user  = await User.create({ name, email, password });
        const token = jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, { expiresIn: '7d' });

        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    }),

    login: catchAsync(async (req, res) => {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password)))
            throw new AppError('Invalid credentials', 401);

        const token = jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }),

    me: catchAsync(async (req, res) => res.json(req.user)),
};

// User Controller
const userController = {
    getAll: catchAsync(async (req, res) => {
        const users = await User.find().select('-password');
        res.json({ count: users.length, data: users });
    }),

    getOne: catchAsync(async (req, res) => {
        const user = await User.findById(req.params.id);
        if (!user) throw new AppError('User not found', 404);
        res.json(user);
    }),

    update: catchAsync(async (req, res) => {
        const { name } = req.body;
        const user = await User.findByIdAndUpdate(req.params.id, { name }, { new: true });
        if (!user) throw new AppError('User not found', 404);
        res.json(user);
    }),

    delete: catchAsync(async (req, res) => {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) throw new AppError('User not found', 404);
        await Post.deleteMany({ author: req.params.id }); // cascade delete posts
        res.status(204).send();
    }),
};

// Post Controller
const postController = {
    getAll: catchAsync(async (req, res) => {
        const posts = await Post.find().populate('author', 'name email').sort('-createdAt');
        res.json({ count: posts.length, data: posts });
    }),

    getOne: catchAsync(async (req, res) => {
        const post = await Post.findById(req.params.id).populate('author', 'name');
        if (!post) throw new AppError('Post not found', 404);
        res.json(post);
    }),

    create: catchAsync(async (req, res) => {
        const post = await Post.create({ ...req.body, author: req.user._id });
        res.status(201).json(post);
    }),

    update: catchAsync(async (req, res) => {
        const post = await Post.findById(req.params.id);
        if (!post) throw new AppError('Post not found', 404);
        if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
            throw new AppError('Not authorized to edit this post', 403);
        Object.assign(post, req.body);
        await post.save();
        res.json(post);
    }),

    delete: catchAsync(async (req, res) => {
        const post = await Post.findById(req.params.id);
        if (!post) throw new AppError('Post not found', 404);
        if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
            throw new AppError('Not authorized to delete this post', 403);
        await post.deleteOne();
        res.status(204).send();
    }),
};

// ============================================================
// ROUTES  (normally: routes/*.js)
// ============================================================
const authRouter = express.Router();
authRouter.post('/register', authController.register);
authRouter.post('/login',    authController.login);
authRouter.get('/me',        protect, authController.me);

const userRouter = express.Router();
userRouter.get('/',      protect, authorize('admin'), userController.getAll);
userRouter.get('/:id',   protect, userController.getOne);
userRouter.patch('/:id', protect, userController.update);
userRouter.delete('/:id', protect, authorize('admin'), userController.delete);

const postRouter = express.Router();
postRouter.get('/',      postController.getAll);
postRouter.get('/:id',   postController.getOne);
postRouter.post('/',     protect, postController.create);
postRouter.patch('/:id', protect, postController.update);
postRouter.delete('/:id', protect, postController.delete);

// ============================================================
// APP SETUP  (normally: app.js)
// ============================================================
const app = express();
app.use(express.json());

app.use('/api/auth',  authRouter);
app.use('/api/users', userRouter);
app.use('/api/posts', postRouter);

// Error handler (normally: middleware/errorHandler.js)
app.use((err, req, res, next) => {
    const code = err.statusCode || 500;
    res.status(code).json({ error: err.message });
});

// ============================================================
// SERVER START  (normally: server.js)
// ============================================================
mongoose.connect(config.dbUrl)
    .then(() => {
        app.listen(config.port, () => {
            console.log(`\n✅ MVC API running at http://localhost:${config.port}\n`);
            console.log('API Endpoints:');
            console.log('  POST /api/auth/register  { name, email, password }');
            console.log('  POST /api/auth/login      { email, password }');
            console.log('  GET  /api/auth/me         (needs token)');
            console.log('  GET  /api/users           (admin only)');
            console.log('  GET  /api/posts');
            console.log('  POST /api/posts           { title, content, tags } (needs token)');
        });
    })
    .catch(err => { console.error('DB failed:', err.message); process.exit(1); });
