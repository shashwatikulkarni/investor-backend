"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analyticsController_1 = require("../controllers/analyticsController");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Platform-wide analytics (admin only or public summary)
router.get('/platform', auth_1.authenticateToken, analyticsController_1.AnalyticsController.getPlatformAnalytics);
router.get('/trends', auth_1.authenticateToken, analyticsController_1.AnalyticsController.getTrendAnalytics);
// Deal-specific analytics
router.get('/deals/:dealId', analyticsController_1.AnalyticsController.getDealAnalytics);
// Corporate analytics (their own deals)
router.get('/corporate/dashboard', auth_1.authenticateToken, (0, auth_1.requireRole)(['CORPORATE']), analyticsController_1.AnalyticsController.getCorporateAnalytics);
// Investor analytics (their portfolio)
router.get('/investor/dashboard', auth_1.authenticateToken, (0, auth_1.requireRole)(['INVESTOR']), analyticsController_1.AnalyticsController.getInvestorAnalytics);
exports.default = router;
//# sourceMappingURL=analyticsRoutes.js.map