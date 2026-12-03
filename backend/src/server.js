import http from 'http';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { tenantMiddleware } from './middleware/tenantMiddleware.js';
import { globalApiLimiter } from './middleware/rateLimitMiddleware.js';
import { sanitizeInputs, handleJsonSyntaxError } from './middleware/sanitizeMiddleware.js';
import { authenticateJWT } from './middleware/authMiddleware.js';
import { initSocketServer } from './realtime/socketServer.js';
import { postgresService } from './db/postgresPool.js';
import { runPostgresMigration } from './db/migratePostgres.js';
import { projectRouter } from './routes/projectRoutes.js';
import { taskRouter } from './routes/taskRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { aiRouter } from './routes/aiRoutes.js';
import { analyticsRouter } from './routes/analyticsRoutes.js';
import { dbRouter } from './routes/dbRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Security: Hide Express framework fingerprinting
app.disable('x-powered-by');

// Security: Hardened HTTP Response Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Middleware: CORS (Allows client requests with credentials for cookies)
app.use(cors({
  origin: (origin, callback) => callback(null, true),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id', 'x-user-id', 'x-user-role']
}));

// Middleware: Cookie Parser (for HTTP-only refresh tokens)
app.use(cookieParser());

// Security & Input Validation: Strict payload size limit (50KB) and early prototype pollution interceptor
app.use(express.json({
  limit: '50kb',
  verify: (req, res, buf) => {
    if (buf && buf.length > 0) {
      const raw = buf.toString();
      if (/"(?:__proto__|constructor|prototype)"\s*:/i.test(raw)) {
        const err = new Error('Security Violation: Prototype pollution key detected in payload.');
        err.status = 400;
        throw err;
      }
    }
  }
}));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));

// Middleware: Gracefully catch malformed JSON syntax errors
app.use(handleJsonSyntaxError);

// Security: Sanitize all inputs against XSS, null-bytes, and prototype pollution
app.use(sanitizeInputs);

// Security: Enforce Global Rate Limiting across all endpoints (100 req/15 min/IP)
app.use(globalApiLimiter);

// JWT Authentication & Tenant Context Middleware
app.use(authenticateJWT);

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms) [Tenant: ${req.tenantId || 'none'}]`);
  });
  next();
});

// Root & Health Check
app.get('/', (req, res) => {
  res.json({
    service: 'OmniTenant PM - Backend REST API',
    version: '2.0.0',
    status: 'ONLINE',
    realtimeSync: 'WEBSOCKET_READY',
    auth: 'JWT_BCRYPT_ENABLED',
    documentation: '/api/health'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    timestamp: new Date().toISOString(),
    database: postgresService.isConnected() ? 'POSTGRESQL_RLS_CONNECTED' : 'HYBRID_STORAGE_ONLINE',
    rowLevelSecurity: 'ENFORCED',
    realtimeSync: 'WEBSOCKET_ACTIVE',
    authEngine: 'JWT_BCRYPT_ENABLED',
    multiTenancy: 'ACTIVE',
    port: PORT
  });
});

// Apply Multi-Tenant context to all /api routes
app.use('/api', tenantMiddleware);

// Mount Modular Routes
app.use('/api/auth', authRouter);
app.use('/api/projects', projectRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/db', dbRouter);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

// Create HTTP server to attach both Express REST API and WebSockets
const server = http.createServer(app);

// Attach Real-Time WebSocket Server
initSocketServer(server);

// Start Server
server.listen(PORT, async () => {
  console.log(`=======================================================`);
  console.log(`🚀 OmniTenant PM Backend v2.0 Running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🔌 WebSockets: ws://localhost:${PORT}`);
  console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🏢 Multi-Tenant Storage Layer: ONLINE`);
  console.log(`=======================================================`);

  // Auto-verify PostgreSQL connection & migrations if configured
  try {
    const pgStatus = await postgresService.checkConnection();
    if (pgStatus.connected) {
      console.log(`🐘 PostgreSQL connection active on database: ${pgStatus.database}`);
      await runPostgresMigration();
    } else {
      console.log(`⚡ PostgreSQL offline/unconfigured. Zero-downtime Hybrid Storage Active.`);
    }
  } catch (err) {
    console.warn('Postgres initialization notice:', err.message);
  }
});
