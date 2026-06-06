import { Router } from 'express';
import { serveHome } from '../../controllers/web.controller.js';

const router = Router();

router.get('/', serveHome);

export default router;
