const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const { protect, authorize } = require('../middleware/authMiddleware');

// ─── GET /api/users/workers — Farmer fetches available workers ────────────────
router.get('/workers', protect, authorize('farmer', 'admin'), async (req, res, next) => {
    try {
        const workers = await User.find({ role: 'worker' }).select('name email phone');
        res.status(200).json({ success: true, data: workers });
    } catch (err) { next(err); }
});

// ─── GET /api/users/addresses — Get customer's saved addresses ────────────────
router.get('/addresses', protect, authorize('customer'), async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('addresses');
        res.status(200).json({ success: true, data: user.addresses });
    } catch (err) { next(err); }
});

// ─── POST /api/users/addresses — Add a new address ───────────────────────────
router.post('/addresses', protect, authorize('customer'), async (req, res, next) => {
    try {
        const { label, street, city, state, pincode, isDefault } = req.body;
        const user = await User.findById(req.user._id);

        // If new address is default, unset all others
        if (isDefault) user.addresses.forEach((a) => { a.isDefault = false; });

        // If this is the first address, make it default automatically
        const makeDefault = isDefault || user.addresses.length === 0;

        user.addresses.push({ label: label || 'Home', street, city, state, pincode, isDefault: makeDefault });
        await user.save();

        res.status(201).json({ success: true, data: user.addresses });
    } catch (err) { next(err); }
});

// ─── PUT /api/users/addresses/:id — Update an address ────────────────────────
router.put('/addresses/:id', protect, authorize('customer'), async (req, res, next) => {
    try {
        const { label, street, city, state, pincode, isDefault } = req.body;
        const user = await User.findById(req.user._id);
        const addr = user.addresses.id(req.params.id);
        if (!addr) { res.status(404); throw new Error('Address not found'); }

        if (isDefault) user.addresses.forEach((a) => { a.isDefault = false; });

        addr.label = label ?? addr.label;
        addr.street = street ?? addr.street;
        addr.city = city ?? addr.city;
        addr.state = state ?? addr.state;
        addr.pincode = pincode ?? addr.pincode;
        addr.isDefault = isDefault ?? addr.isDefault;

        await user.save();
        res.status(200).json({ success: true, data: user.addresses });
    } catch (err) { next(err); }
});

// ─── DELETE /api/users/addresses/:id — Delete an address ─────────────────────
router.delete('/addresses/:id', protect, authorize('customer'), async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        const addr = user.addresses.id(req.params.id);
        if (!addr) { res.status(404); throw new Error('Address not found'); }

        const wasDefault = addr.isDefault;
        addr.deleteOne();

        // If deleted address was default, assign default to first remaining
        if (wasDefault && user.addresses.length > 0) user.addresses[0].isDefault = true;

        await user.save();
        res.status(200).json({ success: true, data: user.addresses });
    } catch (err) { next(err); }
});

// ─── PUT /api/users/addresses/:id/set-default — Set default address ───────────
router.put('/addresses/:id/set-default', protect, authorize('customer'), async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        user.addresses.forEach((a) => { a.isDefault = a._id.toString() === req.params.id; });
        await user.save();
        res.status(200).json({ success: true, data: user.addresses });
    } catch (err) { next(err); }
});

module.exports = router;
