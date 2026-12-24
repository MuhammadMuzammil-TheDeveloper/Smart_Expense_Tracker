import { Router } from 'express';
import { requireDatabase } from '../middlewares/database.middleware.js';
import adminRoutes from './admin.routes.js';
import analyticsRoutes from './analytics.routes.js';
import authRoutes from './auth.routes.js';
import budgetRoutes from './budget.routes.js';
import categoryRoutes from './category.routes.js';
import goalRoutes from './goal.routes.js';
import healthRoutes from './health.routes.js';
import reportRoutes from './report.routes.js';
import transactionRoutes from './transaction.routes.js';

// All routes here are served under /api. Each future module adds one line.
const router = Router();

router.use('/health', healthRoutes);

// Everything below needs the database.
router.use(requireDatabase);
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/transactions', transactionRoutes);
router.use('/budgets', budgetRoutes);
router.use('/goals', goalRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);

export default router;
