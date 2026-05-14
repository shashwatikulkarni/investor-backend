import { Response } from 'express';
import { MatchService } from '../services/matchService';
import { AuthRequest } from '../middlewares/auth';

export class MatchController {
  static async getRecommendedDeals(req: AuthRequest, res: Response) {
    const result = await MatchService.getRecommendedDeals(req.user!.userId);
    res.status(200).json({ status: 'success', data: result });
  }
}
