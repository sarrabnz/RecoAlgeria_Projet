const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');

dotenv.config();

const authRoutes = require('./routes/auth');
const subscriptionRoutes = require('./routes/subscription');
const dataRoutes = require('./routes/data');
const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// FIX: trust proxy
app.set('trust proxy', 1);

const corsOptions = {
  origin: (origin, callback) => {
    // Autoriser: pas d'origin (curl/Postman/proxy Vite) + tout localhost/127.0.0.1
    if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS: origine non autorisée: ' + origin));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Gérer le preflight OPTIONS sur toutes les routes
app.options('*', cors(corsOptions));
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requetes, reessayez dans 15 minutes.' }
});
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/client', apiRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err.message);
  res.status(500).json({ error: 'Erreur interne du serveur.' });
});

app.listen(PORT, () => {
  console.log('RecSys AI Backend running on port ' + PORT);
  console.log('Supabase: ' + (process.env.SUPABASE_URL ? 'Connecte' : 'Non configure'));
  console.log('ADMIN LOGIN => Email: admin@recsys-ai.io | Password: Rcs@Admin7#Ai2025!');
});