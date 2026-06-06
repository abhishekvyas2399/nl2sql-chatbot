import { Router } from 'express';
import { validateQueryBody } from '../../../../middleware/validate.middleware.js';
import { runQuery } from '../../../../controllers/query.controller.js';

const router = Router();

router.post('/', validateQueryBody, runQuery);

export default router;
