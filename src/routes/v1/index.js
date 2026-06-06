import { Router } from 'express';
import insertRoutes from './features/insert/insert.routes.js';
import queryRoutes from './features/query/query.routes.js';

const router = Router();

router.use('/insert', insertRoutes);
router.use('/query', queryRoutes);

export default router;
