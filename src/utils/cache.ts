import NodeCache from 'node-cache';
import { config } from '../config/env';

export const cache = new NodeCache({ stdTTL: config.CACHE_TTL }); // Configurable TTL

export const CacheKey = {
  DEALS_LIST: 'deals:list:',
  DEAL_BY_ID: 'deal:',
  RECOMMENDED_DEALS: 'deals:recommended:',
  DEAL_ANALYTICS: 'analytics:deal:',
  INVESTOR_PROFILE: 'investor:profile:',
  SEARCH_RESULTS: 'search:',
};

export const cacheManager = {
  set: (key: string, value: any, ttl?: number) => {
    if (config.CACHE_ENABLED) {
      if (ttl !== undefined) {
        cache.set(key, value, ttl);
      } else {
        cache.set(key, value);
      }
    }
  },
  get: (key: string) => {
    if (config.CACHE_ENABLED) {
      return cache.get(key);
    }
    return undefined;
  },
  del: (key: string) => {
    if (config.CACHE_ENABLED) {
      cache.del(key);
    }
  },
  flushAll: () => {
    cache.flushAll();
  },
  // Invalidate related cache keys
  invalidateDealCache: (dealId: number) => {
    cache.del(CacheKey.DEAL_BY_ID + dealId);
    cache.keys().forEach((key) => {
      if (key.startsWith(CacheKey.DEALS_LIST) || key.startsWith(CacheKey.RECOMMENDED_DEALS)) {
        cache.del(key);
      }
    });
  },
};
