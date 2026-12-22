import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Setting from '../models/Setting.js';
import Contact from '../models/Contact.js';

const VALID_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
export const getDashboardStats = async (_req, res, next) => {
  try {
    const [totalProducts, totalOrders, totalCustomers, pendingOrders, recentOrders, revenueAgg, lowStockProducts, monthlySalesAgg] =
      await Promise.all([
        Product.countDocuments(),
        Order.countDocuments(),
        User.countDocuments({ role: 'customer' }),
        Order.countDocuments({ orderStatus: 'Pending' }),
        Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name email').lean(),
        Order.aggregate([
          { $match: { orderStatus: { $ne: 'Cancelled' } } },
          { $group: { _id: null, totalSales: { $sum: '$totalPrice' } } },
        ]),
        Product.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
          .select('name slug stock lowStockThreshold basePrice defaultWeight images')
          .sort({ stock: 1 })
          .limit(10)
          .lean(),
        Order.aggregate([
          { $match: { orderStatus: { $ne: 'Cancelled' } } },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
              },
              revenue: { $sum: '$totalPrice' },
              orders: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
          { $limit: 12 },
        ]),
      ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const salesChart = monthlySalesAgg.map((m) => ({
      label: `${monthNames[m._id.month - 1]} ${String(m._id.year).slice(-2)}`,
      revenue: m.revenue,
      orders: m.orders,
    }));

    res.json({
      stats: {
        totalProducts,
        totalOrders,
        totalCustomers,
        totalSales: revenueAgg[0]?.totalSales || 0,
        pendingOrders,
      },
      recentOrders,
      lowStockProducts,
      salesChart,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && VALID_STATUSES.includes(status) ? { orderStatus: status } : {};

    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (orderStatus && !VALID_STATUSES.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status value.' });
    }

    const prevStatus = order.orderStatus;
    if (orderStatus) {
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        status: orderStatus,
        note: note ? String(note).trim() : `Status updated to ${orderStatus} by admin.`,
      });

      // Restock if admin cancels an active COD/Paid order
      if (
        orderStatus === 'Cancelled' &&
        prevStatus !== 'Cancelled' &&
        (order.paymentMethod === 'COD' || order.paymentStatus === 'Paid')
      ) {
        for (const item of order.items) {
          const prod = await Product.findById(item.product);
          if (!prod) continue;
          const variant = prod.variants?.find((v) => v.weight === item.weight);
          if (variant) {
            variant.stock += item.quantity;
            prod.stock = prod.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
          } else {
            prod.stock += item.quantity;
          }
          await prod.save();
        }
      }
    }

    if (paymentStatus && ['Pending', 'Paid', 'Failed', 'Refunded'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    res.json({ message: 'Order updated successfully.', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered customers with order stats (Admin)
// @route   GET /api/admin/customers
// @access  Private/Admin
export const getCustomers = async (_req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: {
            $sum: { $cond: [{ $ne: ['$orderStatus', 'Cancelled'] }, '$totalPrice', 0] },
          },
          lastOrderAt: { $max: '$createdAt' },
        },
      },
    ]);

    const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
    const enriched = customers.map((c) => {
      const st = statsMap.get(String(c._id));
      return {
        ...c,
        orderCount: st?.orderCount || 0,
        totalSpent: st?.totalSpent || 0,
        lastOrderAt: st?.lastOrderAt || null,
      };
    });

    res.json({ customers: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders for a specific customer (Admin)
// @route   GET /api/admin/customers/:id/orders
// @access  Private/Admin
export const getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 }).lean();
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product inventory stock quickly (Admin)
// @route   PUT /api/admin/inventory/:productId
// @access  Private/Admin
export const updateInventory = async (req, res, next) => {
  try {
    const { variants, stock, lowStockThreshold } = req.body;
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    if (Array.isArray(variants) && variants.length > 0) {
      product.variants = variants.map((v) => ({
        weight: String(v.weight).trim(),
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
        stock: Math.max(0, Number(v.stock) || 0),
        sku: v.sku,
      }));
    } else if (stock !== undefined) {
      product.stock = Math.max(0, Number(stock) || 0);
    }

    if (lowStockThreshold !== undefined) {
      product.lowStockThreshold = Math.max(0, Number(lowStockThreshold) || 0);
    }

    await product.save();
    res.json({ message: 'Inventory updated successfully.', product });
  } catch (error) {
    next(error);
  }
};

// @desc    Get or update store settings (WhatsApp, shipping)
// @route   GET / PUT /api/admin/settings
// @access  Private/Admin
export const getSettings = async (_req, res, next) => {
  try {
    const doc = (await Setting.findOne({ key: 'store' }).lean()) || {
      key: 'store',
      whatsappNumber: process.env.WHATSAPP_NUMBER || '',
      supportEmail: process.env.SUPPORT_EMAIL || '',
      freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD) || 499,
      standardShippingCharge: Number(process.env.STANDARD_SHIPPING_CHARGE) || 49,
    };
    res.json({ settings: doc });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const { whatsappNumber, supportEmail, freeShippingThreshold, standardShippingCharge } =
      req.body;
    const doc = await Setting.findOneAndUpdate(
      { key: 'store' },
      {
        $set: {
          whatsappNumber: whatsappNumber !== undefined ? String(whatsappNumber).replace(/[^\d]/g, '') : '',
          supportEmail: supportEmail !== undefined ? String(supportEmail).trim() : '',
          freeShippingThreshold:
            freeShippingThreshold !== undefined ? Math.max(0, Number(freeShippingThreshold)) : 499,
          standardShippingCharge:
            standardShippingCharge !== undefined ? Math.max(0, Number(standardShippingCharge)) : 49,
        },
      },
      { upsert: true, new: true }
    );
    res.json({ message: 'Store settings saved.', settings: doc });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer contact enquiries (Admin)
// @route   GET /api/admin/enquiries
// @access  Private/Admin
export const getEnquiries = async (_req, res, next) => {
  try {
    const enquiries = await Contact.find().sort({ createdAt: -1 }).lean();
    res.json({ enquiries });
  } catch (error) {
    next(error);
  }
};
