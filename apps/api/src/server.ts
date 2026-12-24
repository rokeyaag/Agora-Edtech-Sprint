import { buildServer } from './app.js';
import { env } from './config/env.js';

const { httpServer, io } = buildServer();

httpServer.listen(env.PORT, () => {
  console.log(`[classarena-api] listening on http://localhost:${env.PORT}`);
});

function shutdown(signal: string) {
  console.log(`[classarena-api] received ${signal}, shutting down gracefully...`);
  io.close(() => {
    httpServer.close(() => {
      process.exit(0);
    });
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
