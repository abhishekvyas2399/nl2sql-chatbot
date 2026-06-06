import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import v1Routes from './v1/index.js';
import webRoutes from './web/web.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Aggregates all route modules and mounts them on the given app.
 * - GET / -> web (HTML page)
 * - /api -> v1 (POST /api/insert, POST /api/query)
 * - static: /public
 */
export function registerRoutes(app) {
  const projectRoot = path.join(__dirname, '..', '..');
  app.use(express.static(path.join(projectRoot, 'public')));
  app.use('/', webRoutes);
  app.use('/api', v1Routes);
}
