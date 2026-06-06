import { config } from '../config/index.js';
import { processPdfAndInsert } from '../services/insert.service.js';

/**
 * POST /api/insert - upload PDF, extract text, Gemini -> JSON, insert via Prisma.
 */
export async function insertFromPdf(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ error: 'No PDF file uploaded' });
  }
  if (!config.geminiApiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const result = await processPdfAndInsert(req.file.buffer);
    res.json(result);
  } catch (err) {
    err.statusCode = err.message?.includes('No text') || err.message?.includes('valid array') ? 400 : 500;
    next(err);
  }
}
