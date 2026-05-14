"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = exports.requireRole = exports.authenticateToken = void 0;
const errors_1 = require("../utils/errors");
const authService_1 = require("../services/authService");
const db_1 = __importDefault(require("../config/db"));
/**
 * Authenticate JWT token from Authorization header
 */
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            throw new errors_1.AppError('Access denied. No token provided.', errors_1.HttpStatus.UNAUTHORIZED);
        }
        const payload = await authService_1.AuthService.verifyToken(token);
        // Verify user still exists and is active
        const user = await db_1.default.user.findUnique({ where: { id: payload.userId } });
        if (!user || !user.isActive) {
            throw new errors_1.AppError('User no longer exists or is inactive', errors_1.HttpStatus.UNAUTHORIZED);
        }
        req.user = payload;
        next();
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            next(error);
        }
        else {
            next(new errors_1.AppError('Invalid token', errors_1.HttpStatus.FORBIDDEN));
        }
    }
};
exports.authenticateToken = authenticateToken;
/**
 * Authorize based on user role(s)
 */
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new errors_1.AppError('Access denied. Insufficient permissions.', errors_1.HttpStatus.FORBIDDEN));
        }
        next();
    };
};
exports.requireRole = requireRole;
/**
 * Optional authentication - doesn't fail if token is missing but verifies if present
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (token) {
            const payload = await authService_1.AuthService.verifyToken(token);
            req.user = payload;
        }
    }
    catch (error) {
        // Continue without authentication
    }
    next();
};
exports.optionalAuth = optionalAuth;
//# sourceMappingURL=auth.js.map