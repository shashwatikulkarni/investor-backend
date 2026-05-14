"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const authService_1 = require("../services/authService");
const asyncHandler_1 = require("../utils/asyncHandler");
const errors_1 = require("../utils/errors");
class AuthController {
}
exports.AuthController = AuthController;
_a = AuthController;
/**
 * Register a new user
 */
AuthController.register = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { email, password, firstName, lastName, role, riskAppetite, preferredIndustries, budgetMin, budgetMax } = req.body;
    const result = await authService_1.AuthService.register(email, password, firstName, lastName, role);
    // If investor, update profile
    if (role === 'INVESTOR' && (riskAppetite || preferredIndustries || budgetMin || budgetMax)) {
        await authService_1.AuthService.updateInvestorProfile(result.user.id, {
            riskAppetite,
            preferredIndustries,
            budgetMin,
            budgetMax,
        });
    }
    res.status(errors_1.HttpStatus.CREATED).json({
        status: 'success',
        data: result,
    });
});
/**
 * Login user
 */
AuthController.login = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService_1.AuthService.login(email, password);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Refresh access token
 */
AuthController.refreshToken = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await authService_1.AuthService.refreshToken(refreshToken);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: result,
    });
});
/**
 * Get current user profile
 */
AuthController.getProfile = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const user = await authService_1.AuthService.getUserById(req.user.userId);
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: user,
    });
});
/**
 * Update investor profile
 */
AuthController.updateProfile = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new Error('User not authenticated');
    }
    const { riskAppetite, preferredIndustries, budgetMin, budgetMax } = req.body;
    const updated = await authService_1.AuthService.updateInvestorProfile(req.user.userId, {
        riskAppetite,
        preferredIndustries,
        budgetMin,
        budgetMax,
    });
    res.status(errors_1.HttpStatus.OK).json({
        status: 'success',
        data: updated,
    });
});
//# sourceMappingURL=authController.js.map