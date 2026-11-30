import cors from 'cors';
import express from 'express';
import { db } from './database/connection';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { asyncHandler } from './middleware/asyncHandler';
import { api } from './routes';

export function createApp() {
  const app = express();
  app.use(
    cors({
      origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'],
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.get(
    '/api/health',
    asyncHandler(async (_req, res) => {
      await db.raw('select 1');
      res.json({ success: true, data: { status: 'ok' } });
    }),
  );

  app.use('/api', api);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
