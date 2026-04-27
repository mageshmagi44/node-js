// ============================================================
// CHAPTER 13: MONGODB & MONGOOSE
// Run: npm install mongoose
// Requires MongoDB running (local or Atlas)
// Update DB_URL with your connection string
// ============================================================

const mongoose = require('mongoose');

// ============================================================
// CONNECTION
// ============================================================
const DB_URL = process.env.DB_URL || 'mongodb://localhost:27017/nodejs-mastery';

async function connectDB() {
    try {
        await mongoose.connect(DB_URL);
        console.log('✅ MongoDB connected to:', DB_URL);
    } catch (err) {
        console.error('❌ MongoDB connection failed:', err.message);
        console.log('\nMake sure MongoDB is running:');
        console.log('  Local: mongod  (or start MongoDB service)');
        console.log('  Atlas: use your Atlas connection string in DB_URL');
        process.exit(1);
    }
}

// ============================================================
// SCHEMAS & MODELS
// ============================================================

// Address sub-schema
const addressSchema = new mongoose.Schema({
    street: String,
    city:   String,
    pincode: Number,
    country: { type: String, default: 'India' },
}, { _id: false });  // no separate _id for sub-documents

// User Schema — with validation
const userSchema = new mongoose.Schema({
    name: {
        type:      String,
        required:  [true, 'Name is required'],
        trim:      true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
        type:      String,
        required:  [true, 'Email is required'],
        unique:    true,
        lowercase: true,
        match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    age: {
        type: Number,
        min:  [0, 'Age cannot be negative'],
        max:  [120, 'Invalid age'],
    },
    role: {
        type:    String,
        enum:    ['user', 'admin', 'moderator'],
        default: 'user',
    },
    isActive: {
        type:    Boolean,
        default: true,
    },
    tags:    [String],  // array of strings
    address: addressSchema,
}, {
    timestamps: true,  // auto-adds createdAt and updatedAt
});

// Virtual field — doesn't save to DB, computed on the fly
userSchema.virtual('summary').get(function () {
    return `${this.name} (${this.role}) — ${this.email}`;
});

// Instance method
userSchema.methods.toSafeObject = function () {
    const { password, __v, ...safe } = this.toObject({ virtuals: true });
    return safe;
};

// Static method (on the Model)
userSchema.statics.findByEmail = function (email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Pre-save hook
userSchema.pre('save', function (next) {
    console.log(`  [Hook] About to save user: ${this.name}`);
    next();
});

const User = mongoose.model('User', userSchema);

// Product Schema
const productSchema = new mongoose.Schema({
    name:     { type: String, required: true },
    price:    { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    stock:    { type: Number, default: 0 },
    owner:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // reference to User
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

// ============================================================
// CRUD DEMO
// ============================================================
async function runDemo() {
    await connectDB();

    // Clean up from previous runs
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('\n🧹 Cleaned up previous data\n');

    // --- CREATE ---
    console.log('=== CREATE ===');
    const magesh = await User.create({
        name: 'Magesh', email: 'magesh@example.com', age: 25, role: 'admin',
        tags: ['nodejs', 'mongodb'],
        address: { street: '123 Main St', city: 'Chennai', pincode: 600001 },
    });
    const ravi = await User.create({ name: 'Ravi', email: 'ravi@example.com', age: 30 });
    const priya = await User.create({ name: 'Priya', email: 'priya@example.com', age: 28, role: 'moderator' });
    console.log('Created users:', [magesh.name, ravi.name, priya.name].join(', '));

    // Create product linked to Magesh
    const laptop = await Product.create({ name: 'Laptop', price: 50000, category: 'electronics', stock: 10, owner: magesh._id });
    console.log('Created product:', laptop.name);

    // --- READ ---
    console.log('\n=== READ ===');
    const allUsers = await User.find().select('name email role -_id');
    console.log('All users:');
    allUsers.forEach(u => console.log(`  ${u.name} (${u.role}) — ${u.email}`));

    const foundUser = await User.findById(magesh._id);
    console.log('\nFound by ID:', foundUser?.summary);  // uses virtual

    const admins = await User.find({ role: 'admin' }).select('name role -_id');
    console.log('Admins:', admins.map(u => u.name).join(', '));

    // Static method
    const byEmail = await User.findByEmail('ravi@example.com');
    console.log('Found by email:', byEmail?.name);

    // Populate (join with Product's owner field)
    const productWithOwner = await Product.findById(laptop._id).populate('owner', 'name email');
    console.log(`\nProduct "${productWithOwner.name}" owned by: ${productWithOwner.owner.name}`);

    // --- UPDATE ---
    console.log('\n=== UPDATE ===');
    const updated = await User.findByIdAndUpdate(
        ravi._id,
        { age: 31, $push: { tags: 'react' } },   // $push adds to array
        { new: true, runValidators: true }         // new: return updated doc
    );
    console.log('Updated Ravi:', `age=${updated.age}, tags=[${updated.tags}]`);

    // --- SORTING & PAGINATION ---
    console.log('\n=== SORT & PAGINATION ===');
    const sorted = await User.find().sort({ age: -1 }).select('name age -_id');
    console.log('By age desc:', sorted.map(u => `${u.name}(${u.age})`).join(', '));

    const page1 = await User.find().limit(2).skip(0).select('name -_id');
    console.log('Page 1 (limit 2):', page1.map(u => u.name).join(', '));

    // --- COUNT ---
    const total = await User.countDocuments();
    const activeCount = await User.countDocuments({ isActive: true });
    console.log(`\nTotal: ${total}, Active: ${activeCount}`);

    // --- DELETE ---
    console.log('\n=== DELETE ===');
    await User.findByIdAndDelete(priya._id);
    console.log('Deleted Priya');
    console.log('Remaining:', await User.countDocuments(), 'users');

    // Disconnect
    await mongoose.disconnect();
    console.log('\n✅ Demo complete. Disconnected from MongoDB.');
}

runDemo().catch(err => {
    console.error('Demo failed:', err.message);
    mongoose.disconnect();
});
