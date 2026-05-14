"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errorHandler = (err, req, res, next) => {
    console.error(err);
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    if (err.name === 'ZodError') {
        statusCode = 400;
        message = 'Validation Error';
        return res.status(statusCode).json({
            status: 'error',
            message,
            errors: err.errors,
        });
    }
    res.status(statusCode).json({
        status: 'error',
        message,
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=error.js.map