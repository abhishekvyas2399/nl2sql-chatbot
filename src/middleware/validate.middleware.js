/**
 * Validates that req.body.query is a non-empty string.
 * Use for POST /api/query.
 */
export function validateQueryBody(req, res, next) {
  const query = req.body?.query;
  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ error: 'Missing or invalid "query" in JSON body' });
  }
  req.validatedQuery = query.trim();
  next();
}