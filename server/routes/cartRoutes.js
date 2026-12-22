import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getCart).post(addToCart).delete(clearCart);
router.post('/merge', mergeCart);
router.route('/:id').put(updateCartItem).delete(removeCartItem);

export default router;
