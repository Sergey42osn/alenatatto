// routes/auth.js
import express from 'express';
import {
  login,
  register,
  verifyToken,
  logout,
  logoutAll,
  getActiveSessions,
  revokeSession,
  getProfile
} from '../controllers/authController.js';

const router = express.Router();

// Обработка OPTIONS запросов для каждого маршрута
router.options('/login', (req, res) => {
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.status(200).end();
});

router.options('/register', (req, res) => {
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.status(200).end();
});

router.options('/verify', (req, res) => {
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization');
  res.status(200).end();
});

// Основные маршруты
router.post('/login', login);
router.post('/register', register);
router.get('/verify', verifyToken);
router.post('/logout', logout);
router.post('/logout-all', logoutAll);
router.get('/sessions', getActiveSessions);
router.delete('/sessions/:sessionId', revokeSession);
router.get('/profile', getProfile);

export default router;