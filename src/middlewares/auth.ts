import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';
import { AppError, HttpStatus } from '../utils/errors';
import { AuthService } from '../services/authService';
import prisma from '../config/db';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

/**
 * Authenticate JWT token from Authorization header
 */
export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      throw new AppError('Access denied. No token provided.', HttpStatus.UNAUTHORIZED);
    }

    const payload = await AuthService.verifyToken(token);

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || !user.isActive) {
      throw new AppError('User no longer exists or is inactive', HttpStatus.UNAUTHORIZED);
    }

    req.user = payload;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('Invalid token', HttpStatus.FORBIDDEN));
    }
  }
};

/**
 * Authorize based on user role(s)
 */
export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Access denied. Insufficient permissions.', HttpStatus.FORBIDDEN));
    }
    next();
  };
};

/**
 * Optional authentication - doesn't fail if token is missing but verifies if present
 */
export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const payload = await AuthService.verifyToken(token);
      req.user = payload;
    }
  } catch (error) {
    // Continue without authentication
  }
  next();
};

