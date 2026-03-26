import cors from 'cors';
import express from 'express';

export function createApp() {
  const app = express();

  app.use(express.json());

  const corsOrigin = process.env.CORS_ORIGIN;
  app.use(
    cors(
      corsOrigin
        ? {
            origin: corsOrigin,
          }
        : undefined
    )
  );

  // Endpoint de health para validar integração no desenvolvimento.
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  return app;
}

