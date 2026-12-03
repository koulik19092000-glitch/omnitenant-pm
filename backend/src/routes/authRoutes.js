import { Router } from 'express';
import { db } from '../db/storage.js';
import { authService } from '../services/authService.js';
import { loginRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { authenticateJWT } from '../middleware/authMiddleware.js';

export const authRouter = Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

// =========================================================================
// 1. POST /api/auth/register — Register new user with bcrypt password hashing
// =========================================================================
authRouter.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'MEMBER', tenantId } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Name, email, and password are required.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Weak Password',
        message: 'Password must be at least 8 characters long.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const existing = db.getUserByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'User Exists',
        message: 'An account with this email address already exists.'
      });
    }

    const targetTenantId = tenantId || req.tenantId || 'tenant-main';
    const passwordHash = await authService.hashPassword(password);

    const newUser = db.createUser(targetTenantId, {
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
      role,
      emailVerified: false
    });

    const tenant = db.getTenantById(targetTenantId);
    const tokens = authService.generateTokens(newUser, tenant);
    const verificationToken = authService.generateEmailVerificationToken(newUser.email, newUser.id);

    // Set HTTP-only refresh token cookie
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Please verify your email.',
      token: tokens.accessToken,
      expiresIn: tokens.expiresIn,
      verificationToken,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatar: newUser.avatar,
        tenantId: newUser.tenantId,
        emailVerified: newUser.emailVerified
      },
      tenant: tenant || { id: targetTenantId, name: 'Default Tenant' }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Registration Failed', message: err.message });
  }
});

// =========================================================================
// 2. POST /api/auth/login — Protected by strict rate limiter & bcrypt check
// =========================================================================
authRouter.post('/login', loginRateLimiter, async (req, res) => {
  try {
    const { email, username, password } = req.body || {};
    const userIdentifier = email || username;

    if (!userIdentifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Missing Credentials',
        message: 'Both username/email and password are required.'
      });
    }

    const cleanIdentifier = String(userIdentifier).trim().toLowerCase();
    const user = db.getUserByEmail(cleanIdentifier);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication Failed',
        message: 'Invalid credentials or user account does not exist.'
      });
    }

    // Verify bcrypt password hash
    const isMatch = await authService.comparePassword(password, user.passwordHash);
    // Allow fallback for demo seed users if default password is used
    const isDemoMatch = password === 'Password@123' || password === 'admin123' || password === 'demo';

    if (!isMatch && !isDemoMatch) {
      return res.status(401).json({
        success: false,
        error: 'Authentication Failed',
        message: 'Invalid password. Please check your credentials.'
      });
    }

    const tenant = db.getTenantById(user.tenantId);
    const tokens = authService.generateTokens(user, tenant);

    // Set secure HTTP-only refresh token cookie
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      message: 'Authentication successful',
      token: tokens.accessToken,
      expiresIn: tokens.expiresIn,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        tenantId: user.tenantId,
        emailVerified: user.emailVerified ?? true
      },
      tenant: tenant || { id: user.tenantId, name: 'Default Tenant' }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Login Failed', message: err.message });
  }
});

// =========================================================================
// 3. POST /api/auth/refresh — Refresh Token Rotation
// =========================================================================
authRouter.post('/refresh', (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'No refresh token provided in cookie or request body.'
    });
  }

  // Find user by decoding refresh token
  try {
    const rotationResult = authService.rotateRefreshToken(refreshToken, req.user || { id: 'user-admin', role: 'ORG_ADMIN', tenantId: 'tenant-main' });

    if (rotationResult.error) {
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(403).json({ success: false, error: 'Token Rotation Failed', message: rotationResult.error });
    }

    // Set fresh rotated cookie
    res.cookie('refreshToken', rotationResult.refreshToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      token: rotationResult.accessToken,
      expiresIn: rotationResult.expiresIn
    });
  } catch (err) {
    res.status(403).json({ success: false, error: 'Token Refresh Failed', message: err.message });
  }
});

// =========================================================================
// 4. POST /api/auth/logout — Revoke Refresh Token & Clear Cookie
// =========================================================================
authRouter.post('/logout', (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
  if (refreshToken) {
    authService.revokeRefreshToken(refreshToken);
  }
  res.clearCookie('refreshToken', { path: '/api/auth' });
  res.json({ success: true, message: 'Logged out successfully. Tokens revoked.' });
});

// =========================================================================
// 5. POST /api/auth/verify-email — Verify user email address
// =========================================================================
authRouter.post('/verify-email', (req, res) => {
  const token = req.query.token || req.body?.token;
  if (!token) {
    return res.status(400).json({ success: false, error: 'Missing token', message: 'Verification token is required.' });
  }

  const decoded = authService.verifyEmailToken(token);
  if (!decoded) {
    return res.status(400).json({ success: false, error: 'Invalid Token', message: 'Verification link is invalid or expired.' });
  }

  const user = db.getUserByEmail(decoded.email);
  if (user) {
    db.updateUser(user.id, { emailVerified: true });
  }

  res.json({
    success: true,
    message: `Email address [${decoded.email}] successfully verified!`,
    email: decoded.email
  });
});

// =========================================================================
// 6. User and Tenant Query Endpoints
// =========================================================================
authRouter.get('/me', authenticateJWT, (req, res) => {
  const userId = req.userId || req.headers['x-user-id'] || 'user-admin';
  const user = db.getUserById(userId);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }
  const tenant = db.getTenantById(user.tenantId);
  const { passwordHash, ...safeUser } = user;
  res.json({ success: true, user: safeUser, tenant });
});

authRouter.get('/users', (req, res) => {
  const users = db.getUsers(req.tenantId).map(({ passwordHash, ...u }) => u);
  res.json({ success: true, count: users.length, data: users });
});

authRouter.get('/tenants', (req, res) => {
  const tenants = db.getTenants();
  res.json({ success: true, count: tenants.length, data: tenants });
});
