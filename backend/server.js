require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const apiV1 = require('./src/api/v1/routes');

const config = require('./src/config/env');

const app = express();
const PORT = config.server.port;

// Middleware
app.use(cors({
  origin: true, // Reflect request origin (allow all)
  credentials: true
}));

app.use(express.json());

// Security: Global Rate Limit
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

// Modular API V1 Implementation
app.use('/api/v1', apiV1);

const { checkDbConnection } = require('./src/config/supabase');

app.listen(PORT, async () => {
  console.log(`[Oxxy Backend] Modular Architecture Active on port ${PORT}`);
  await checkDbConnection();
});
