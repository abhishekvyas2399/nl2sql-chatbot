/**
 * Centralized error handler middleware.
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export function errorHandler(err, req, res, next) {
  console.error('Error:', err.message || err);

  const status = err.statusCode || err.status || 500;
  const payload = { error: err.message || 'Internal server error' };
  if (err.generatedSql) payload.generatedSql = err.generatedSql;

  res.status(status).json(payload);
}
