const Product = require('../models/productModel');
const { cloudinary } = require('../config/cloudinary');

// ─── Helper: extract public_id from Cloudinary URL ───────────────────────────
const getPublicId = (url) => {
    if (!url) return null;
    try {
        const parts = url.split('/');
        const filename = parts[parts.length - 1].split('.')[0];
        const folder = parts[parts.length - 2];
        return `${folder}/${filename}`;
    } catch { return null; }
};

// ─── @desc    Create a product (Farmer only)
// ─── @route   POST /api/products
// ─── @access  Private (farmer)
const createProduct = async (req, res, next) => {
    try {
        req.body.farmerId = req.user._id;

        // If a file was uploaded, attach Cloudinary URL + public_id
        if (req.file) {
            req.body.image = req.file.path;          // full Cloudinary HTTPS URL
            req.body.imagePublicId = req.file.filename;     // e.g. farmdirect/products/abc123
        }

        const product = await Product.create(req.body);
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        // If Cloudinary upload succeeded but DB save failed, clean up orphaned image
        if (req.file?.filename) {
            await cloudinary.uploader.destroy(req.file.filename).catch(() => { });
        }
        next(error);
    }
};

// ─── @desc    Update a product (Farmer only — must own the product)
// ─── @route   PUT /api/products/:id
// ─── @access  Private (farmer)
const updateProduct = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        if (product.farmerId.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error('You are not authorized to update this product');
        }

        // If a new image was uploaded:
        if (req.file) {
            // Delete old image from Cloudinary (best effort)
            const oldId = product.imagePublicId || getPublicId(product.image);
            if (oldId) {
                await cloudinary.uploader.destroy(oldId).catch(() => { });
            }
            req.body.image = req.file.path;
            req.body.imagePublicId = req.file.filename;
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        // Roll back new upload if DB update failed
        if (req.file?.filename) {
            await cloudinary.uploader.destroy(req.file.filename).catch(() => { });
        }
        next(error);
    }
};

// ─── @desc    Delete a product (Farmer only — must own the product)
// ─── @route   DELETE /api/products/:id
// ─── @access  Private (farmer)
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        if (product.farmerId.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error('You are not authorized to delete this product');
        }

        // Delete image from Cloudinary
        const publicId = product.imagePublicId || getPublicId(product.image);
        if (publicId) {
            await cloudinary.uploader.destroy(publicId).catch(() => { });
        }

        await product.deleteOne();
        res.status(200).json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get all products — supports search, category filter, pagination
// ─── @route   GET /api/products?search=tomato&category=vegetables&page=1&limit=20
// ─── @access  Public
const getAllProducts = async (req, res, next) => {
    try {
        const { search, category, page = 1, limit = 20 } = req.query;

        // Build query filter
        const filter = {};
        if (category && category !== 'all') filter.category = category;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, parseInt(limit, 10) || 20);
        const skip = (pageNum - 1) * limitNum;
        const total = await Product.countDocuments(filter);

        const products = await Product.find(filter)
            .populate('farmerId', 'name email phone')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        res.status(200).json({
            success: true,
            count: products.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: products,
        });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get single product by ID
// ─── @route   GET /api/products/:id
// ─── @access  Public
const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).populate(
            'farmerId',
            'name email phone'
        );

        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// ─── @desc    Get all products by the logged-in farmer
// ─── @route   GET /api/products/my-products
// ─── @access  Private (farmer)
const getMyProducts = async (req, res, next) => {
    try {
        const products = await Product.find({ farmerId: req.user._id }).sort({
            createdAt: -1,
        });

        res.status(200).json({ success: true, count: products.length, data: products });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProduct,
    updateProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    getMyProducts,
};
