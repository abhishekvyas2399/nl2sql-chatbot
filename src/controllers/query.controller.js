import { config } from '../config/index.js';
import { executeNaturalLanguageQuery } from '../services/query.service.js';

/**
 * POST /api/query - natural language -> Gemini SQL (SELECT only) -> pg -> result.
 */
export async function runQuery(req, res, next) {
  if (!config.geminiApiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const result = await executeNaturalLanguageQuery(req.validatedQuery);
    res.json(result);
  } catch (err) {
    if (err.message === 'Only SELECT queries are allowed') {
      err.statusCode = 400;
    }
    next(err);
  }
}
