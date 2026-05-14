import { Response } from 'express';
import { AnalyticsService } from '../services/analyticsService';
import { AuthRequest } from '../middlewares/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../utils/errors';

export class AnalyticsController {
  /**
   * Get analytics for a specific deal
   */
  static getDealAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AnalyticsService.getDealAnalytics(Number(req.params.dealId));

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get analytics for corporate (all their deals)
   */
  static getCorporateAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await AnalyticsService.getCorporateAnalytics(req.user.userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get analytics for investor
   */
  static getInvestorAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const result = await AnalyticsService.getInvestorAnalytics(req.user.userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get platform-wide analytics
   */
  static getPlatformAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AnalyticsService.getPlatformAnalytics();

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get trend analytics
   */
  static getTrendAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { days = 30 } = req.query;
    const result = await AnalyticsService.getTrendAnalytics(parseInt(days as string) || 30);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });
}
