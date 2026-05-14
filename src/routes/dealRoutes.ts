import { Router } from 'express';
import { DealController } from '../controllers/dealController';
import { authenticateToken, requireRole } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createDealSchema, updateDealSchema, expressInterestSchema } from '../schemas/dealSchema';

const router = Router();

// Public routes - available to all users
router.get('/', DealController.getDeals);
router.get('/:id', DealController.getDealById);
router.get('/:id/similar', DealController.getSimilarDeals);

// Investor routes
router.get('/recommendations/personalized', authenticateToken, requireRole(['INVESTOR']), DealController.getPersonalizedRecommendations);
router.get('/recommendations/diversification', authenticateToken, requireRole(['INVESTOR']), DealController.getDiversificationRecommendations);
router.get('/recommendations/deals', authenticateToken, requireRole(['INVESTOR']), DealController.getRecommendedDeals);

// Investor - express interest in deal
router.post('/:id/interest', authenticateToken, requireRole(['INVESTOR']), validate(expressInterestSchema), DealController.expressInterest);

// Corporate routes
router.post('/', authenticateToken, requireRole(['CORPORATE']), validate(createDealSchema), DealController.createDeal);
router.put('/:id', authenticateToken, requireRole(['CORPORATE']), validate(updateDealSchema), DealController.updateDeal);
router.delete('/:id', authenticateToken, requireRole(['CORPORATE']), DealController.deleteDeal);

// Corporate - approve/reject investments
router.post('/:id/interests/:interestId/approve', authenticateToken, requireRole(['CORPORATE']), DealController.approveInvestment);
router.post('/:id/interests/:interestId/reject', authenticateToken, requireRole(['CORPORATE']), DealController.rejectInvestment);

export default router;
