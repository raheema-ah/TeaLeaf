import express from 'express';
import {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { uploadProductImages } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getProducts)
  .post(protect, adminOnly, uploadProductImages.array('images', 6), createProduct);

router
  .route('/:id')
  .get(getProductByIdOrSlug)
  .put(protect, adminOnly, uploadProductImages.array('images', 6), updateProduct)
  .delete(protect, adminOnly, deleteProduct);

router.post('/:id/reviews', protect, addReview);

export default router;
