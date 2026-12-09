require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./openapi.json');

const authRoutes = require('./routes/auth');
const recognitionRoutes = require('./routes/recognitions');
const collectionRoutes = require('./routes/collections');
const postRuleRoutes = require('./routes/postRules');
const adminRoutes = require('./routes/admin');
const languageRoutes = require('./routes/languages');

const app = express();
app.set('trust proxy', 1);
app.use('/api-docs', helmet({ contentSecurityPolicy: false }), swaggerUi.serve, swaggerUi.setup(openapi));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) return cb(null, true);
    return cb(new Error('Домен не разрешён политикой CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: process.env.NODE_ENV === 'test' ? 1000 : 100 });
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/recognitions', recognitionRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/post-rules', postRuleRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/languages', languageRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'TextScan OCR API' }));

app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.name === 'MulterError') {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Файл больше 10 МБ' : 'Недопустимый файл';
    return res.status(400).json({ error: msg });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON' });
  if (!err.status) console.error(err);
  return res.status(err.status || 500).json({ error: err.status ? err.message : 'Ошибка сервера' });
});

module.exports = app;
