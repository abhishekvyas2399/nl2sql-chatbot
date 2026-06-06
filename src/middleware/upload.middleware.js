import multer from 'multer';
import { constants } from '../config/index.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: constants.MAX_PDF_SIZE_BYTES },
});

export const uploadSinglePdf = upload.single('file');
