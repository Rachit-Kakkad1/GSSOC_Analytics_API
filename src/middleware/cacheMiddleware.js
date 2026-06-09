const cache = require('../utils/cache');

const cacheMiddleware = (durationSeconds = 3600) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }
    const key = '__express__' + (req.originalUrl || req.url);
    const cachedResponse = await cache.get(key);

    if (cachedResponse) {
      return res.status(200).json(cachedResponse);
    } else {
      res.sendResponse = res.json;
      res.json = (body) => {
        if (res.statusCode === 200 && body && body.success) {
          cache.set(key, body, durationSeconds);
        }
        res.sendResponse(body);
      };
      next();
    }
  };
};

module.exports = cacheMiddleware;
