const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./errors');

function createExpressApp(mountRoutes) {
  const app = express();
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  mountRoutes(app);
  app.use(errorHandler);
  return app;
}

module.exports = { createExpressApp };
