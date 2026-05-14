import { Router } from 'express';
import { AnalyticsController } from '../controllers/analyticsController';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

// Platform-wide analytics (admin only or public summary)
router.get('/platform', authenticateToken, AnalyticsController.getPlatformAnalytics);
router.get('/trends', authenticateToken, AnalyticsController.getTrendAnalytics);

// Deal-specific analytics
router.get('/deals/:dealId', AnalyticsController.getDealAnalytics);

// Corporate analytics (their own deals)
router.get('/corporate/dashboard', authenticateToken, requireRole(['CORPORATE']), AnalyticsController.getCorporateAnalytics);

// Investor analytics (their portfolio)
router.get('/investor/dashboard', authenticateToken, requireRole(['INVESTOR']), AnalyticsController.getInvestorAnalytics);

export default router;
