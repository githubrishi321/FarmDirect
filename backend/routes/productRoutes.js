const express = require('express');
const router = express.Router();
const {
    createProduct,
    updateProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    getMyProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// Multer error handler — converts multer errors to JSON responses
const handleUpload = (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (!err) return next();

        // File too large
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ success: false, message: 'Image must be under 2 MB' });
        }
        // Wrong file type (thrown in fileFilter)
        return res.status(400).json({ success: false, message: err.message || 'Invalid file type' });
    });
};

// ─── Farmer-only: own listing (MUST be before /:id) ──────────────────────────
router.get('/my-products', protect, authorize('farmer', 'admin'), getMyProducts);

// ─── Public ───────────────────────────────────────────────────────────────────
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// ─── Farmer-only: create / update / delete ────────────────────────────────────
router.post('/', protect, authorize('farmer', 'admin'), handleUpload, createProduct);
router.put('/:id', protect, authorize('farmer', 'admin'), handleUpload, updateProduct);
router.delete('/:id', protect, authorize('farmer', 'admin'), deleteProduct);

module.exports = router;
