"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const db_1 = __importDefault(require("./config/db"));
const PORT = env_1.config.PORT;
async function startServer() {
    try {
        // Test database connection
        await db_1.default.$connect();
        console.log('✅ Database connected');
        // Start server
        app_1.default.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📝 Environment: ${env_1.config.NODE_ENV}`);
            console.log(`🔗 Database: ${env_1.config.DATABASE_URL}`);
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    await db_1.default.$disconnect();
    process.exit(0);
});
startServer();
//# sourceMappingURL=server.js.map