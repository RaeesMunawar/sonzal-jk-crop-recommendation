const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const recommendationRoutes = require('./routes/recommendation.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

// Trust Railway/cloud proxy — required for rate-limiter & real IP
app.set('trust proxy', 1);

app.use(morgan('combined'));
app.use(helmet());

// CORS: allow all localhost ports (dev) + any Railway domain (prod)
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const isLocalhost = /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
                        /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
    const isRailway   = /https?:\/\/.*\.(up\.)?railway\.app$/.test(origin);
    const isAllowed   = origin === process.env.CLIENT_URL;
    if (isLocalhost || isRailway || isAllowed) callback(null, true);
    else callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use(globalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// Root — friendly message when someone visits the backend URL directly
app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'CropSense API',
    version: '1.0.0',
    message: 'API is running. Visit the frontend at the CropSense app URL.',
    endpoints: {
      health: '/health',
      auth:   '/api/auth/*',
      user:   '/api/user/*'
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/recommendations', recommendationRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

// Connect & start
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
})
.then(() => {
  const PORT = process.env.PORT || 4500;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch((err) => {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});

module.exports = app;
