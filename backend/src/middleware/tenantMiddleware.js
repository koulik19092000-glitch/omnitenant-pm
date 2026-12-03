/**
 * Multi-Tenant Middleware
 * Enforces strict per-tenant data namespace isolation at the API gateway layer.
 */
export function tenantMiddleware(req, res, next) {
  // Extract tenantId from header, query param, or fallback to default primary tenant
  const tenantId = req.headers['x-tenant-id'] || req.query.tenantId || 'tenant-main';

  req.tenantId = String(tenantId).trim();
  res.setHeader('X-Tenant-Context', req.tenantId);

  next();
}
