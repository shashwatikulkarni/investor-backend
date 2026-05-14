import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import prisma from '../config/db';
import { config } from '../config/env';
import { AppError, HttpStatus } from '../utils/errors';

interface TokenPayload {
  userId: number;
  email: string;
  role: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    role: string;
  };
}

export class AuthService {
  /**
   * Register a new user
   */
  static async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: string = 'INVESTOR'
  ): Promise<AuthResponse> {
    // Validate role
    const validRoles = ['INVESTOR', 'CORPORATE', 'ADMIN'];
    if (!validRoles.includes(role)) {
      throw new AppError('Invalid role', HttpStatus.BAD_REQUEST);
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError('User already exists', HttpStatus.CONFLICT);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role,
      },
    });

    // Create investor profile if role is INVESTOR
    if (role === 'INVESTOR') {
      await prisma.investorProfile.create({
        data: {
          userId: user.id,
          riskAppetite: 'MEDIUM',
          preferredIndustries: JSON.stringify([]),
          budgetMin: 0,
          budgetMax: 0,
        },
      });
    }

    const tokens = this.generateTokens(user.id, user.email, user.role);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Login user
   */
  static async login(email: string, password: string): Promise<AuthResponse> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials', HttpStatus.UNAUTHORIZED);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', HttpStatus.UNAUTHORIZED);
    }

    const tokens = this.generateTokens(user.id, user.email, user.role);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Refresh access token
   */
  static async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET) as TokenPayload;

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || !user.isActive) {
        throw new AppError('User not found', HttpStatus.NOT_FOUND);
      }

      const newAccessToken = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRE as any }
      );

      return { accessToken: newAccessToken };
    } catch (error) {
      throw new AppError('Invalid refresh token', HttpStatus.UNAUTHORIZED);
    }
  }

  /**
   * Verify token and return user
   */
  static async verifyToken(token: string): Promise<TokenPayload> {
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as TokenPayload;
      return decoded;
    } catch (error) {
      throw new AppError('Invalid token', HttpStatus.UNAUTHORIZED);
    }
  }

  /**
   * Generate JWT tokens
   */
  private static generateTokens(userId: number, email: string, role: string) {
    const payload: TokenPayload = { userId, email, role };

    const accessToken = jwt.sign(payload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRE as any,
    });

    const refreshToken = jwt.sign(payload, config.JWT_REFRESH_SECRET, {
      expiresIn: config.JWT_REFRESH_EXPIRE as any,
    });

    return { accessToken, refreshToken };
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        investorProfile: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', HttpStatus.NOT_FOUND);
    }

    return user;
  }

  /**
   * Update investor profile
   */
  static async updateInvestorProfile(
    userId: number,
    updates: {
      riskAppetite?: string;
      preferredIndustries?: string[];
      budgetMin?: number;
      budgetMax?: number;
    }
  ) {
    const profile = await prisma.investorProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new AppError('Investor profile not found', HttpStatus.NOT_FOUND);
    }

    const updated = await prisma.investorProfile.update({
      where: { userId },
      data: {
        riskAppetite: updates.riskAppetite || profile.riskAppetite,
        preferredIndustries: updates.preferredIndustries
          ? JSON.stringify(updates.preferredIndustries)
          : profile.preferredIndustries,
        budgetMin: updates.budgetMin !== undefined ? updates.budgetMin : profile.budgetMin,
        budgetMax: updates.budgetMax !== undefined ? updates.budgetMax : profile.budgetMax,
      },
    });

    return {
      ...updated,
      preferredIndustries: JSON.parse(updated.preferredIndustries),
    };
  }
}

