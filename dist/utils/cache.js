"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheManager = exports.CacheKey = exports.cache = void 0;
const node_cache_1 = __importDefault(require("node-cache"));
const env_1 = require("../config/env");
exports.cache = new node_cache_1.default({ stdTTL: env_1.config.CACHE_TTL }); // Configurable TTL
exports.CacheKey = {
    DEALS_LIST: 'deals:list:',
    DEAL_BY_ID: 'deal:',
    RECOMMENDED_DEALS: 'deals:recommended:',
    DEAL_ANALYTICS: 'analytics:deal:',
    INVESTOR_PROFILE: 'investor:profile:',
    SEARCH_RESULTS: 'search:',
};
exports.cacheManager = {
    set: (key, value, ttl) => {
        if (env_1.config.CACHE_ENABLED) {
            exports.cache.set(key, value, ttl);
        }
    },
    get: (key) => {
        if (env_1.config.CACHE_ENABLED) {
            return exports.cache.get(key);
        }
        return undefined;
    },
    del: (key) => {
        if (env_1.config.CACHE_ENABLED) {
            exports.cache.del(key);
        }
    },
    flushAll: () => {
        exports.cache.flushAll();
    },
    // Invalidate related cache keys
    invalidateDealCache: (dealId) => {
        exports.cache.del(exports.CacheKey.DEAL_BY_ID + dealId);
        exports.cache.keys().forEach((key) => {
            if (key.startsWith(exports.CacheKey.DEALS_LIST) || key.startsWith(exports.CacheKey.RECOMMENDED_DEALS)) {
                exports.cache.del(key);
            }
        });
    },
};
//# sourceMappingURL=cache.js.map