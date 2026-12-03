import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'omnicloud-saas-access-secret-key-32-chars-long!';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'omnicloud-saas-refresh-secret-key-32-chars-long!';
const ACCESS_EXPIRES_IN = '15m';
const REFRESH_EXPIRES_IN = '7d';

// In-memory / storage backed active refresh tokens whitelist: Map<refreshToken, { userId, tenantId, expiresAt }>
const activeRefreshTokens = new Map();

export const authService = {
  /**
   * Hash a plain-text password with bcrypt (salt rounds: 10)
   */
  hashPassword: async (password) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  },

  /**
   * Verify password against bcrypt hash
   */
  comparePassword: async (password, hash) => {
    if (!password || !hash) return false;
    return bcrypt.compare(password, hash);
  },

  /**
   * Generate access token (short-lived, 15m) and refresh token (long-lived, 7d)
   */
  generateTokens: (user, tenant) => {
    const payload = {
      sub: user.id,
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId || tenant?.id || 'tenant-main'
    };

    const accessToken = jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
    const refreshToken = jwt.sign(
      { sub: user.id, tenantId: payload.tenantId, type: 'refresh' },
      REFRESH_SECRET,
      { expiresIn: REFRESH_EXPIRES_IN }
    );

    // Save refresh token to whitelist with expiry
    activeRefreshTokens.set(refreshToken, {
      userId: user.id,
      tenantId: payload.tenantId,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
    });

    return { accessToken, refreshToken, expiresIn: 900 };
  },

  /**
   * Verify Access Token
   */
  verifyAccessToken: (token) => {
    try {
      return jwt.verify(token, ACCESS_SECRET);
    } catch (err) {
      return null;
    }
  },

  /**
   * Verify and Rotate Refresh Token
   */
  rotateRefreshToken: (oldRefreshToken, user, tenant) => {
    try {
      const decoded = jwt.verify(oldRefreshToken, REFRESH_SECRET);
      
      // Check if token exists in active token set
      if (!activeRefreshTokens.has(oldRefreshToken)) {
        // Suspected token reuse / compromise! Invalidate all tokens for this user
        for (const [t, data] of activeRefreshTokens.entries()) {
          if (data.userId === decoded.sub) {
            activeRefreshTokens.delete(t);
          }
        }
        return { error: 'Invalid or revoked refresh token. Please re-login.' };
      }

      // Invalidate old token
      activeRefreshTokens.delete(oldRefreshToken);

      // Issue fresh pair
      const tokens = authService.generateTokens(user, tenant);
      return { success: true, ...tokens };
    } catch (err) {
      return { error: 'Expired or malformed refresh token.' };
    }
  },

  /**
   * Revoke a refresh token (logout)
   */
  revokeRefreshToken: (refreshToken) => {
    activeRefreshTokens.delete(refreshToken);
  },

  /**
   * Generate signed email verification token
   */
  generateEmailVerificationToken: (email, userId) => {
    return jwt.sign(
      { email, userId, action: 'VERIFY_EMAIL' },
      ACCESS_SECRET,
      { expiresIn: '24h' }
    );
  },

  /**
   * Verify email verification token
   */
  verifyEmailToken: (token) => {
    try {
      const decoded = jwt.verify(token, ACCESS_SECRET);
      if (decoded.action !== 'VERIFY_EMAIL') return null;
      return decoded;
    } catch {
      return null;
    }
  }
};
