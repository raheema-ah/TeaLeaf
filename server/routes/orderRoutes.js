import express from 'express';
import {
  createOrder,
  verifyRazorpayPayment,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.post('/:id/verify-payment', verifyRazorpayPayment);
router.put('/:id/cancel', cancelMyOrder);

export default router;
