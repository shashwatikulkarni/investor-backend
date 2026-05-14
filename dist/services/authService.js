"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const db_1 = __importDefault(require("../config/db"));
const env_1 = require("../config/env");
const errors_1 = require("../utils/errors");
class AuthService {
    /**
     * Register a new user
     */
    static async register(email, password, firstName, lastName, role = 'INVESTOR') {
        // Validate role
        const validRoles = ['INVESTOR', 'CORPORATE', 'ADMIN'];
        if (!validRoles.includes(role)) {
            throw new errors_1.AppError('Invalid role', errors_1.HttpStatus.BAD_REQUEST);
        }
        // Check if user exists
        const existingUser = await db_1.default.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            throw new errors_1.AppError('User already exists', errors_1.HttpStatus.CONFLICT);
        }
        // Hash password
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        // Create user
        const user = await db_1.default.user.create({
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
            await db_1.default.investorProfile.create({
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
    static async login(email, password) {
        // Find user
        const user = await db_1.default.user.findUnique({
            where: { email },
        });
        if (!user || !user.isActive) {
            throw new errors_1.AppError('Invalid credentials', errors_1.HttpStatus.UNAUTHORIZED);
        }
        // Verify password
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            throw new errors_1.AppError('Invalid credentials', errors_1.HttpStatus.UNAUTHORIZED);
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
    static async refreshToken(refreshToken) {
        try {
            const decoded = jsonwebtoken_1.default.verify(refreshToken, env_1.config.JWT_REFRESH_SECRET);
            const user = await db_1.default.user.findUnique({
                where: { id: decoded.userId },
            });
            if (!user || !user.isActive) {
                throw new errors_1.AppError('User not found', errors_1.HttpStatus.NOT_FOUND);
            }
            const newAccessToken = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, env_1.config.JWT_SECRET, { expiresIn: env_1.config.JWT_EXPIRE });
            return { accessToken: newAccessToken };
        }
        catch (error) {
            throw new errors_1.AppError('Invalid refresh token', errors_1.HttpStatus.UNAUTHORIZED);
        }
    }
    /**
     * Verify token and return user
     */
    static async verifyToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, env_1.config.JWT_SECRET);
            return decoded;
        }
        catch (error) {
            throw new errors_1.AppError('Invalid token', errors_1.HttpStatus.UNAUTHORIZED);
        }
    }
    /**
     * Generate JWT tokens
     */
    static generateTokens(userId, email, role) {
        const payload = { userId, email, role };
        const accessToken = jsonwebtoken_1.default.sign(payload, env_1.config.JWT_SECRET, {
            expiresIn: env_1.config.JWT_EXPIRE,
        });
        const refreshToken = jsonwebtoken_1.default.sign(payload, env_1.config.JWT_REFRESH_SECRET, {
            expiresIn: env_1.config.JWT_REFRESH_EXPIRE,
        });
        return { accessToken, refreshToken };
    }
    /**
     * Get user by ID
     */
    static async getUserById(userId) {
        const user = await db_1.default.user.findUnique({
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
            throw new errors_1.AppError('User not found', errors_1.HttpStatus.NOT_FOUND);
        }
        return user;
    }
    /**
     * Update investor profile
     */
    static async updateInvestorProfile(userId, updates) {
        const profile = await db_1.default.investorProfile.findUnique({
            where: { userId },
        });
        if (!profile) {
            throw new errors_1.AppError('Investor profile not found', errors_1.HttpStatus.NOT_FOUND);
        }
        const updated = await db_1.default.investorProfile.update({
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
exports.AuthService = AuthService;
//# sourceMappingURL=authService.js.map