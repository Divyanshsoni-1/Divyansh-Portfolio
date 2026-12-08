import cors from 'cors';
import { env } from '../config/env.js';

const allowedOrigins = new Set(env.corsOrigins);

export const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow non-browser clients (curl, health monitors, same-origin SSR/tools)
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    const error = new Error('Origin not allowed by CORS policy');
    error.statusCode = 403;
    error.code = 'CORS_ORIGIN_DENIED';
    return callback(error);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
});
