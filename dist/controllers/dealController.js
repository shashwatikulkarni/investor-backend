"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DealController = void 0;
const dealService_1 = require("../services/dealService");
const matchService_1 = require("../services/matchService");
const asyncHandler_1 = require("../utils/asyncHandler");
const errors_1 = require("../utils/errors");
class DealController {
}
exports.DealController = DealController;
_a = DealController;
/**
 * Create a new deal (corporate only)
 */
DealController.createDeal = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await dealService_1.DealService.createDeal(req.user.userId, req.body);
    res.status(errors_1.HttpStatus.CREATED).json({
        status: 'success',
        data: result,
    });
});
/**
 * Update deal (corporate only)
 */
DealController.updateDeal = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await dealService_1.DealService.updateDeal(Number(req.params.id), req.user.userId, req.body);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Soft delete deal (corporate only)
 */
DealController.deleteDeal = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await dealService_1.DealService.softDeleteDeal(Number(req.params.id), req.user.userId);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get all deals with filters and pagination
 */
DealController.getDeals = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { minROI, maxRisk, industry, minSize, maxSize, sortBy, sortOrder = 'desc', page = 1, limit = 20, } = req.query;
    const result = await dealService_1.DealService.getDeals({
        minROI: minROI ? parseFloat(minROI) : undefined,
        maxRisk: maxRisk,
        industry: industry,
        minSize: minSize ? parseFloat(minSize) : undefined,
        maxSize: maxSize ? parseFloat(maxSize) : undefined,
        sortBy: sortBy,
        sortOrder: sortOrder,
        page: parseInt(page) || 1,
        limit: Math.min(parseInt(limit) || 20, 100), // Max 100 items
    });
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get deal by ID with details
 */
DealController.getDealById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await dealService_1.DealService.getDealById(Number(req.params.id));
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get recommended deals for investor
 */
DealController.getRecommendedDeals = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const { limit = 20 } = req.query;
    const result = await matchService_1.MatchService.getRecommendedDeals(req.user.userId, parseInt(limit) || 20);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get personalized recommendations based on investment history
 */
DealController.getPersonalizedRecommendations = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const { limit = 20 } = req.query;
    const result = await matchService_1.MatchService.getPersonalizedRecommendations(req.user.userId, parseInt(limit) || 20);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get portfolio diversification recommendations
 */
DealController.getDiversificationRecommendations = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const { limit = 10 } = req.query;
    const result = await matchService_1.MatchService.getDiversificationRecommendations(req.user.userId, parseInt(limit) || 10);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Express interest in a deal
 */
DealController.expressInterest = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await dealService_1.DealService.expressInterest(Number(req.params.id), req.user.userId, req.body.amount);
    res.status(errors_1.HttpStatus.CREATED).json({
        status: 'success',
        data: result,
    });
});
/**
 * Approve investment (corporate only)
 */
DealController.approveInvestment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await dealService_1.DealService.approveInvestment(Number(req.params.interestId), req.user.userId);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Reject investment (corporate only)
 */
DealController.rejectInvestment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const result = await dealService_1.DealService.rejectInvestment(Number(req.params.interestId), req.user.userId);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get similar deals
 */
DealController.getSimilarDeals = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { limit = 10 } = req.query;
    const result = await matchService_1.MatchService.getSimilarDeals(Number(req.params.id), parseInt(limit) || 10);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
//# sourceMappingURL=dealController.js.map