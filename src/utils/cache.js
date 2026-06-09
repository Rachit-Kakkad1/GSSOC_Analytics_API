const NodeCache = require('node-cache');
const { createClient } = require('redis');

class CacheService {
  constructor() {
    this.memoryCache = new NodeCache({ stdTTL: 3600 }); // 1 hour default
    this.redisClient = null;
    this.useRedis = false;

    if (process.env.REDIS_URL) {
      this.redisClient = createClient({ url: process.env.REDIS_URL });
      this.redisClient.on('error', (err) => console.warn('Redis Client Error:', err.message));
      this.redisClient.on('connect', () => {
        console.log('✅ Connected to Redis');
        this.useRedis = true;
      });
      this.redisClient.connect().catch(err => {
        console.warn('Redis connection failed, falling back to in-memory cache');
        this.useRedis = false;
      });
    } else {
      console.log('ℹ️ No REDIS_URL found. Using in-memory cache.');
    }
  }

  async get(key) {
    if (this.useRedis && this.redisClient.isOpen) {
      try {
        const val = await this.redisClient.get(key);
        return val ? JSON.parse(val) : null;
      } catch (err) {
        return this.memoryCache.get(key);
      }
    }
    return this.memoryCache.get(key);
  }

  async set(key, value, ttlSeconds = 3600) {
    if (this.useRedis && this.redisClient.isOpen) {
      try {
        await this.redisClient.setEx(key, ttlSeconds, JSON.stringify(value));
        return;
      } catch (err) {}
    }
    this.memoryCache.set(key, value, ttlSeconds);
  }

  async flushAll() {
    if (this.useRedis && this.redisClient.isOpen) {
      try {
        await this.redisClient.flushAll();
      } catch (err) {}
    }
    this.memoryCache.flushAll();
  }
}

module.exports = new CacheService();
