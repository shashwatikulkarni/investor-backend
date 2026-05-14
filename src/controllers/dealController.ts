import { Response } from 'express';
import { DealService } from '../services/dealService';
import { MatchService } from '../services/matchService';
import { AuthRequest } from '../middlewares/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../utils/errors';

export class DealController {
  /**
   * Create a new deal (corporate only)
   */
  static createDeal = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await DealService.createDeal(req.user.userId, req.body);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Update deal (corporate only)
   */
  static updateDeal = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await DealService.updateDeal(Number(req.params.id), req.user.userId, req.body);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Soft delete deal (corporate only)
   */
  static deleteDeal = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await DealService.softDeleteDeal(Number(req.params.id), req.user.userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get all deals with filters and pagination
   */
  static getDeals = asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
      minROI,
      maxRisk,
      industry,
      minSize,
      maxSize,
      sortBy,
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    const result = await DealService.getDeals({
      minROI: minROI ? parseFloat(minROI as string) : undefined,
      maxRisk: maxRisk as string,
      industry: industry as string,
      minSize: minSize ? parseFloat(minSize as string) : undefined,
      maxSize: maxSize ? parseFloat(maxSize as string) : undefined,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
      page: parseInt(page as string) || 1,
      limit: Math.min(parseInt(limit as string) || 20, 100), // Max 100 items
    });

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get deal by ID with details
   */
  static getDealById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await DealService.getDealById(Number(req.params.id));

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get recommended deals for investor
   */
  static getRecommendedDeals = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const { limit = 20 } = req.query;
    const result = await MatchService.getRecommendedDeals(req.user.userId, parseInt(limit as string) || 20);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get personalized recommendations based on investment history
   */
  static getPersonalizedRecommendations = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const { limit = 20 } = req.query;
    const result = await MatchService.getPersonalizedRecommendations(
      req.user.userId,
      parseInt(limit as string) || 20
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get portfolio diversification recommendations
   */
  static getDiversificationRecommendations = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const { limit = 10 } = req.query;
    const result = await MatchService.getDiversificationRecommendations(
      req.user.userId,
      parseInt(limit as string) || 10
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Express interest in a deal
   */
  static expressInterest = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await DealService.expressInterest(Number(req.params.id), req.user.userId, req.body.amount);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Approve investment (corporate only)
   */
  static approveInvestment = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await DealService.approveInvestment(Number(req.params.interestId), req.user.userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Reject investment (corporate only)
   */
  static rejectInvestment = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await DealService.rejectInvestment(Number(req.params.interestId), req.user.userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get similar deals
   */
  static getSimilarDeals = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { limit = 10 } = req.query;
    const result = await MatchService.getSimilarDeals(Number(req.params.id), parseInt(limit as string) || 10);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });
}
