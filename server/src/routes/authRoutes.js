import { Router } from 'express';
import { loginAdmin, logoutAdmin, getCurrentAdmin } from '../controllers/authController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { loginRateLimiter } from '../middleware/rateLimiter.js';
import { loginSchema, validateBody } from '../validators/authValidators.js';

const authRoutes = Router();

authRoutes.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

authRoutes.post('/login', loginRateLimiter, validateBody(loginSchema), loginAdmin);
authRoutes.post('/logout', logoutAdmin);
authRoutes.get('/me', requireAuth, requireAdmin, getCurrentAdmin);

export default authRoutes;
