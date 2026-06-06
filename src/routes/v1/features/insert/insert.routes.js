import { Router } from 'express';
import { uploadSinglePdf } from '../../../../middleware/upload.middleware.js';
import { insertFromPdf } from '../../../../controllers/insert.controller.js';

const router = Router();

router.post('/', uploadSinglePdf, insertFromPdf);

export default router;
