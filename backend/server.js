const http = require('http');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { init: initSocket } = require('./socket/socketManager');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ── Security middleware ───────────────────────────────────────────────────────
app.use(helmet());                          // Sets secure HTTP headers

// Rate limit auth routes: max 20 requests per 15 minutes per IP
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

// General API rate limit: 200 req/min per IP
const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please slow down.' },
});

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'] }));

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));   // strict limiter
app.use('/api/users', apiLimiter, require('./routes/userRoutes'));
app.use('/api/products', apiLimiter, require('./routes/productRoutes'));
app.use('/api/orders', apiLimiter, require('./routes/orderRoutes'));
app.use('/api/reviews', apiLimiter, require('./routes/reviewRoutes'));
app.use('/api/stats', apiLimiter, require('./routes/statsRoutes'));  // public platform stats

// Health check
app.get('/', (req, res) => {
    res.json({ message: 'FarmDirect API is running...' });
});

// ── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── HTTP + Socket.io server ───────────────────────────────────────────────────
const httpServer = http.createServer(app);
initSocket(httpServer);   // attach Socket.io to the HTTP server

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
