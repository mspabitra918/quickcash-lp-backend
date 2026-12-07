import { Router } from 'express';
import leadRoutes from './lead.routes';
import adminRoutes from './admin.routes';
const router = Router();
router.use('/lead', leadRoutes);
router.use('/admin', adminRoutes);
/**
 * @openapi
 * /api/v1/health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check API health
 *     responses:
 *       200:
 *         description: API is healthy
 */
router.get('/health', (_req, res) => res.json({ success: true, status: 'ok' }));
export default router;
