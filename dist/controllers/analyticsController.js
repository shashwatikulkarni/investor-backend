"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsController = void 0;
const analyticsService_1 = require("../services/analyticsService");
const asyncHandler_1 = require("../utils/asyncHandler");
const errors_1 = require("../utils/errors");
class AnalyticsController {
}
exports.AnalyticsController = AnalyticsController;
_a = AnalyticsController;
/**
 * Get analytics for a specific deal
 */
AnalyticsController.getDealAnalytics = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await analyticsService_1.AnalyticsService.getDealAnalytics(Number(req.params.dealId));
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get analytics for corporate (all their deals)
 */
AnalyticsController.getCorporateAnalytics = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await analyticsService_1.AnalyticsService.getCorporateAnalytics(req.user.userId);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get analytics for investor
 */
AnalyticsController.getInvestorAnalytics = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await analyticsService_1.AnalyticsService.getInvestorAnalytics(req.user.userId);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get platform-wide analytics
 */
AnalyticsController.getPlatformAnalytics = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await analyticsService_1.AnalyticsService.getPlatformAnalytics();
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get trend analytics
 */
AnalyticsController.getTrendAnalytics = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { days = 30 } = req.query;
    const result = await analyticsService_1.AnalyticsService.getTrendAnalytics(parseInt(days) || 30);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
//# sourceMappingURL=analyticsController.js.map