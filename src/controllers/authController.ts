import { Response } from 'express';
import { AuthService } from '../services/authService';
import { AuthRequest } from '../middlewares/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpStatus } from '../utils/errors';

export class AuthController {
  /**
   * Register a new user
   */
  static register = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, password, firstName, lastName, role, riskAppetite, preferredIndustries, budgetMin, budgetMax } =
      req.body;

    const result = await AuthService.register(email, password, firstName, lastName, role);

    // If investor, update profile
    if (role === 'INVESTOR' && (riskAppetite || preferredIndustries || budgetMin || budgetMax)) {
      await AuthService.updateInvestorProfile(result.user.id, {
        riskAppetite,
        preferredIndustries,
        budgetMin,
        budgetMax,
      });
    }

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Login user
   */
  static login = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Refresh access token
   */
  static refreshToken = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;
    const result = await AuthService.refreshToken(refreshToken);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: result,
    });
  });

  /**
   * Get current user profile
   */
  static getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const user = await AuthService.getUserById(req.user.userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: user,
    });
  });

  /**
   * Update investor profile
   */
  static updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new Error('User not authenticated');
    }

    const { riskAppetite, preferredIndustries, budgetMin, budgetMax } = req.body;

    const updated = await AuthService.updateInvestorProfile(req.user.userId, {
      riskAppetite,
      preferredIndustries,
      budgetMin,
      budgetMax,
    });

    res.status(HttpStatus.OK).json({
      status: 'success',
      data: updated,
    });
  });
}
