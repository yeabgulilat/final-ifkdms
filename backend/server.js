const express        = require('express');
const cookieParser   = require('cookie-parser');
const mongoose       = require('mongoose');
const cors           = require('cors');
const path           = require('path');
const helmet         = require('helmet');
const rateLimit      = require('express-rate-limit');
const mongoSanitize  = require('express-mongo-sanitize');
const morgan         = require('morgan');
require('dotenv').config();

const app = express();

// ── Trust proxy (IMPORTANT for deployment) ──
app.set('trust proxy', 1);

// ── Security headers ──
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// ── Logging (dev only) ──
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── CORS ──
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(cookieParser());

// ── Body parsers ──
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Sanitize ──
app.use(mongoSanitize());

// ── Rate limiting ──
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many login attempts. Try again later.' },
}));

app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  message: { message: 'Too many requests. Slow down.' },
}));

// ── Static files ──
app.use('/uploads', express.static(path.join(__dirname, 'src/uploads')));

// ── Routes ──
app.use('/api/auth',         require('./src/routes/authRoutes'));
app.use('/api/users',        require('./src/routes/userRoutes'));
app.use('/api/residents',    require('./src/routes/residentRoutes'));
app.use('/api/requests',     require('./src/routes/requestRoutes'));
app.use('/api/vital-events', require('./src/routes/vitalEventRoutes'));
app.use('/api/marriages',    require('./src/routes/marriageRoutes'));
app.use('/api/divorces',     require('./src/routes/divorceRoutes'));
app.use('/api/stats',        require('./src/routes/statsRoutes'));
app.use('/api/certificates', require('./src/routes/certificateRoutes'));
app.use('/api/migrations',   require('./src/routes/migrationRoutes'));
app.use('/api/settings',      require('./src/routes/settingsRoutes'));
app.use('/api/audit',         require('./src/routes/auditRoutes'));
app.use('/api/notifications', require('./src/routes/notificationRoutes'));

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', env: process.env.NODE_ENV });
});

// ── 404 ──
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ── Error handler ──
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  
  // Don't leak error details in production
  let statusCode = err.status || 500;
  let message = 'Internal Server Error';

  if (process.env.NODE_ENV === 'development') {
    message = err.message || message;
  } else {
    // Hide sensitive error details in production
    if (err.name === 'MongoError' || err.name === 'MongoServerError') {
      message = 'Database error. Please try again later.';
    } else if (err.name === 'ValidationError') {
      message = 'Validation error. Please check your input.';
    } else if (err.message && err.message.includes('duplicate')) {
      message = 'This resource already exists.';
    }
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { 
      error: err.message,
      stack: err.stack 
    }),
  });
});

// ── Start server ──
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });