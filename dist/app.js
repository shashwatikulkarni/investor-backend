"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const dealRoutes_1 = __importDefault(require("./routes/dealRoutes"));
const analyticsRoutes_1 = __importDefault(require("./routes/analyticsRoutes"));
const error_1 = require("./middlewares/error");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'error',
        message: 'Too many requests from this IP, please try again after 15 minutes',
    },
});
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(limiter);
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});
// API Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/deals', dealRoutes_1.default);
app.use('/api/analytics', analyticsRoutes_1.default);
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: 'Route not found',
        path: req.path,
    });
});
// Error Handling Middleware (must be last)
app.use(error_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map