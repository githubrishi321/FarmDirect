const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// ─── Generate JWT ─────────────────────────────────────────────────────────────
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '7d',
    });
};

// ─── @desc    Register a new user
// ─── @route   POST /api/auth/register
// ─── @access  Public
const register = async (req, res, next) => {
    try {
        const { name, email, password, phone, role } = req.body;

        // ── Security: never trust role from client — whitelist only safe roles ──
        const allowedRoles = ['farmer', 'customer', 'worker'];
        const safeRole = allowedRoles.includes(role) ? role : 'customer';

        // Server-side password strength check
        if (!password || password.length < 6) {
            res.status(400);
            throw new Error('Password must be at least 6 characters');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400);
            throw new Error('User with this email already exists');
        }

        // Create user (password hashed automatically via pre-save hook)
        const user = await User.create({ name, email, password, phone, role: safeRole });

        const token = generateToken(user._id, user.role);

        res.status(201).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Login user
// ─── @route   POST /api/auth/login
// ─── @access  Public
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400);
            throw new Error('Please provide email and password');
        }

        // Explicitly select password (it is excluded by default)
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            res.status(401);
            throw new Error('Invalid email or password');
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            res.status(401);
            throw new Error('Invalid email or password');
        }

        const token = generateToken(user._id, user.role);

        res.status(200).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get current logged-in user profile
// ─── @route   GET /api/auth/me
// ─── @access  Private
const getMe = async (req, res, next) => {
    try {
        // req.user is set by the protect middleware
        const user = await User.findById(req.user._id);
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Update profile (name, phone)
// ─── @route   PUT /api/auth/update-profile
// ─── @access  Private
const updateProfile = async (req, res, next) => {
    try {
        const { name, phone } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, phone },
            { new: true, runValidators: true }
        );
        res.status(200).json({
            success: true,
            user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
        });
    } catch (error) { next(error); }
};

// ─── @desc    Change password
// ─── @route   PUT /api/auth/change-password
// ─── @access  Private
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400); throw new Error('Please provide current and new password');
        }
        const user = await User.findById(req.user._id).select('+password');
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) { res.status(401); throw new Error('Current password is incorrect'); }
        user.password = newPassword;
        await user.save();
        res.status(200).json({ success: true, message: 'Password updated successfully' });
    } catch (error) { next(error); }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
