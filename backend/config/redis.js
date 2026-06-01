const redis = require('redis');

let redisClient = null;

const connectRedis = async () => {
  try {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = process.env.REDIS_PORT || 6379;
    const password = process.env.REDIS_PASSWORD;
    const auth = password ? `:${encodeURIComponent(password)}@` : '';

    redisClient = redis.createClient({
      url: `redis://${auth}${host}:${port}`,
      socket: {
        reconnectStrategy: false,
      },
    });

    redisClient.on('error', (err) => console.warn(`Redis unavailable: ${err.message}`));
    redisClient.on('connect', () => console.log('Redis Connected'));

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    redisClient = null;
    console.warn(`Redis disabled: ${error.message}`);
    return null;
  }
};

const getRedisClient = () => redisClient;

module.exports = { connectRedis, getRedisClient };
