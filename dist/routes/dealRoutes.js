"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dealController_1 = require("../controllers/dealController");
const auth_1 = require("../middlewares/auth");
const validate_1 = require("../middlewares/validate");
const dealSchema_1 = require("../schemas/dealSchema");
const router = (0, express_1.Router)();
// Public routes - available to all users
router.get('/', dealController_1.DealController.getDeals);
router.get('/:id', dealController_1.DealController.getDealById);
router.get('/:id/similar', dealController_1.DealController.getSimilarDeals);
// Investor routes
router.get('/recommendations/personalized', auth_1.authenticateToken, (0, auth_1.requireRole)(['INVESTOR']), dealController_1.DealController.getPersonalizedRecommendations);
router.get('/recommendations/diversification', auth_1.authenticateToken, (0, auth_1.requireRole)(['INVESTOR']), dealController_1.DealController.getDiversificationRecommendations);
router.get('/recommendations/deals', auth_1.authenticateToken, (0, auth_1.requireRole)(['INVESTOR']), dealController_1.DealController.getRecommendedDeals);
// Investor - express interest in deal
router.post('/:id/interest', auth_1.authenticateToken, (0, auth_1.requireRole)(['INVESTOR']), (0, validate_1.validate)(dealSchema_1.expressInterestSchema), dealController_1.DealController.expressInterest);
// Corporate routes
router.post('/', auth_1.authenticateToken, (0, auth_1.requireRole)(['CORPORATE']), (0, validate_1.validate)(dealSchema_1.createDealSchema), dealController_1.DealController.createDeal);
router.put('/:id', auth_1.authenticateToken, (0, auth_1.requireRole)(['CORPORATE']), (0, validate_1.validate)(dealSchema_1.updateDealSchema), dealController_1.DealController.updateDeal);
router.delete('/:id', auth_1.authenticateToken, (0, auth_1.requireRole)(['CORPORATE']), dealController_1.DealController.deleteDeal);
// Corporate - approve/reject investments
router.post('/:id/interests/:interestId/approve', auth_1.authenticateToken, (0, auth_1.requireRole)(['CORPORATE']), dealController_1.DealController.approveInvestment);
router.post('/:id/interests/:interestId/reject', auth_1.authenticateToken, (0, auth_1.requireRole)(['CORPORATE']), dealController_1.DealController.rejectInvestment);
exports.default = router;
//# sourceMappingURL=dealRoutes.js.map