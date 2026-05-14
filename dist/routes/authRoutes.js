"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middlewares/auth");
const validate_1 = require("../middlewares/validate");
const userSchema_1 = require("../schemas/userSchema");
const router = (0, express_1.Router)();
// Public routes
router.post('/register', (0, validate_1.validate)(userSchema_1.registerSchema), authController_1.AuthController.register);
router.post('/login', (0, validate_1.validate)(userSchema_1.loginSchema), authController_1.AuthController.login);
router.post('/refresh', (0, validate_1.validate)(userSchema_1.refreshTokenSchema), authController_1.AuthController.refreshToken);
// Protected routes
router.get('/profile', auth_1.authenticateToken, authController_1.AuthController.getProfile);
router.put('/profile', auth_1.authenticateToken, (0, validate_1.validate)(userSchema_1.updateProfileSchema), authController_1.AuthController.updateProfile);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map