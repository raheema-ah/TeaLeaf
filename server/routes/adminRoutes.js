import express from 'express';
import {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getCustomers,
  getCustomerOrders,
  updateInventory,
  getSettings,
  updateSettings,
  getEnquiries,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/customers', getCustomers);
router.get('/customers/:id/orders', getCustomerOrders);
router.put('/inventory/:productId', updateInventory);
router.route('/settings').get(getSettings).put(updateSettings);
router.get('/enquiries', getEnquiries);

export default router;
