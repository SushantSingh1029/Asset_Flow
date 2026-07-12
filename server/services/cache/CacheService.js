const Redis = require('ioredis');

class CacheService {
  constructor() {
    this.redisUrl = process.env.REDIS_URL;
    this.client = null;
    this.isConnected = false;

    if (this.redisUrl) {
      try {
        this.client = new Redis(this.redisUrl, {
          maxRetriesPerRequest: 1,
          retryStrategy: (times) => {
            if (times > 3) {
              console.warn('Redis connection failed, disabling cache.');
              this.isConnected = false;
              return null;
            }
            return Math.min(times * 50, 2000);
          }
        });

        this.client.on('connect', () => {
          console.log('Redis Cache Connected');
          this.isConnected = true;
        });

        this.client.on('error', (err) => {
          console.warn('Redis Cache Error (Degrading to DB only):', err.message);
          this.isConnected = false;
        });
      } catch (err) {
        console.warn('Failed to initialize Redis:', err.message);
      }
    } else {
      console.log('No REDIS_URL provided. CacheService running in degraded (DB-only) mode.');
    }
  }

  async get(key) {
    if (!this.isConnected) return null;
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      return null;
    }
  }

  async set(key, value, ttlSeconds = 300) {
    if (!this.isConnected) return;
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      // ignore
    }
  }

  async invalidate(prefix) {
    if (!this.isConnected) return;
    try {
      const keys = await this.client.keys(`${prefix}*`);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch (err) {
      // ignore
    }
  }

  // Wrapper for metrics/aggregations
  async getOrQuery(key, queryFn, ttlSeconds = 300) {
    const cached = await this.get(key);
    if (cached) return cached;

    const data = await queryFn();
    await this.set(key, data, ttlSeconds);
    return data;
  }
}

module.exports = new CacheService();
