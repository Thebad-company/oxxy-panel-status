const jwt = require('jsonwebtoken');
const config = require('../../../config/env');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.auth.jwtSecret);
    
    // Attach user info to request
    req.user = decoded;
    next();
  } catch (err) {
    console.warn('[Auth Middleware Warning] Invalid token:', err.message);
    res.status(401).json({ error: 'Session expired or invalid token' });
  }
};

module.exports = authMiddleware;
