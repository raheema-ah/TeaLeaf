import express from 'express';
import {
  subscribeNewsletter,
  submitContact,
  getPublicConfig,
} from '../controllers/publicController.js';

const router = express.Router();

router.post('/newsletter', subscribeNewsletter);
router.post('/contact', submitContact);
router.get('/config/public', getPublicConfig);

export default router;
