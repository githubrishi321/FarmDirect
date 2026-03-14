const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },
        password: {
            type: String,
            required: [true, 'Please add a password'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Never return password in queries by default
        },
        phone: {
            type: String,
            required: [true, 'Please add a phone number'],
            match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'],
        },
        role: {
            type: String,
            enum: ['farmer', 'customer', 'worker', 'admin'],
            default: 'customer',
        },
        addresses: [
            {
                label: { type: String, default: 'Home' },   // Home / Work / Other
                street: { type: String, required: true },
                city: { type: String, required: true },
                state: { type: String, required: true },
                pincode: { type: String, required: true },
                isDefault: { type: Boolean, default: false },
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Hash password before saving
// Note: In Mongoose v7+, async pre-hooks do NOT receive `next`.
// Mongoose automatically waits for the returned Promise to resolve.
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Instance method: compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// ── Indexes ───────────────────────────────────────────────────────────────────
userSchema.index({ phone: 1 });   // speeds up profile lookups by phone
userSchema.index({ role: 1 });    // speeds up role-based queries

module.exports = mongoose.model('User', userSchema);
