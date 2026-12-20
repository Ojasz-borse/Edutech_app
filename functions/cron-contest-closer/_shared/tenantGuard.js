const { ApiError } = require('./errors');

/**
 * Enforces strict multi-tenant isolation by deriving school_id from the verified JWT.
 * If a route param/query/body specifies schoolId, it must match req.auth.school_id.
 */
function tenantGuard(req, _res, next) {
  if (!req.auth || !req.auth.school_id) {
    return next(new ApiError(401, 'TENANT_CONTEXT_MISSING', 'Authenticated tenant school_id is missing.'));
  }

  const requestedSchoolId = req.params.schoolId || req.query.school_id || req.body?.school_id;
  if (requestedSchoolId && String(requestedSchoolId) !== String(req.auth.school_id)) {
    return next(new ApiError(403, 'TENANT_MISMATCH', 'Cross-tenant access is forbidden.'));
  }

  req.schoolId = String(req.auth.school_id);
  return next();
}

module.exports = { tenantGuard };
