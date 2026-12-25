import { createServer } from 'node:http';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { attachSocketServer } from './realtime/socket.js';
import { createApiRouter } from './routes/api.js';

export function buildServer() {
  const app = express();
  const corsOrigin =
    env.CORS_ORIGIN.trim() === '*'
      ? true
      : env.CORS_ORIGIN.split(',').map((s) => s.trim());
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(createApiRouter());

  const httpServer = createServer(app);
  const io = attachSocketServer(httpServer);

  return { app, httpServer, io };
}
