import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { connectOnDemand } from './middlewares/connectOnDemand.middleware.js';
import { errorHandler } from './middlewares/errorHandler.middleware.js';
import { notFound } from './middlewares/notFound.middleware.js';
import { apiLimiter } from './middlewares/rateLimiter.middleware.js';
import apiRoutes from './routes/index.js';

// Builds the Express application. server.js starts it, and Vercel starts it from here.
const app = express();

// In production the host (e.g. Vercel or Render) puts one proxy in front of the app.
// Trusting it lets the rate limiter see each visitor's real IP address.
if (env.isProduction) {
  app.set('trust proxy', env.trustProxyHops);
}

app.use(helmet());
app.use(cors({ origin: env.clientUrl }));
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}
app.use(express.json({ limit: '100kb' }));

// Answers contain private financial data, so browsers and proxies must not keep copies.
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
if (env.isServerless) app.use('/api', connectOnDemand);
app.use('/api', apiLimiter, apiRoutes);

// These must stay last: unmatched routes first, then the error handler.
app.use(notFound);
app.use(errorHandler);

export default app;
