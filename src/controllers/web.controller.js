import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * GET / - serve the main HTML page.
 * Public folder is at project root; when running from src/, go up one level.
 */
export async function serveHome(req, res, next) {
  const projectRoot = path.join(__dirname, '..', '..');
  const htmlPath = path.join(projectRoot, 'public', 'index.html');
  try {
    const html = await fs.readFile(htmlPath, 'utf-8');
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (err) {
    next(err);
  }
}
