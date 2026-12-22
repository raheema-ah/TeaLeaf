import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Setting from '../models/Setting.js';
import {
  calculateShipping,
  generateOrderNumber,
  getShippingConfig,
} from '../utils/helpers.js';

const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.includes('your_key_id')) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const validateShippingAddress = (addr) => {
  if (!addr) return 'Shipping details are required.';
  const required = ['name', 'email', 'phone', 'address', 'city', 'state', 'pincode'];
  for (const field of required) {
    if (!addr[field] || !String(addr[field]).trim()) {
      return `Please provide ${field}.`;
    }
  }
  if (!/^\S+@\S+\.\S+$/.test(String(addr.email).trim())) {
    return 'Please enter a valid email address.';
  }
  if (!/^\d{6}$/.test(String(addr.pincode).trim())) {
    return 'Please enter a valid 6-digit Indian PIN code.';
  }
  if (String(addr.phone).replace(/\D/g, '').length < 10) {
    return 'Please enter a valid 10-digit phone number.';
  }
  return null;
};

// Recompute prices and validate stock strictly on the backend
const buildValidatedOrderItems = async (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw Object.assign(new Error('Your order contains no items.'), { statusCode: 400 });
  }

  const orderItems = [];
  for (const entry of rawItems) {
    const productId = entry.productId || entry.product?._id || entry.product;
    const quantity = Number(entry.quantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      throw Object.assign(new Error('Invalid item or quantity in order.'), { statusCode: 400 });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      throw Object.assign(new Error('One of the products in your cart is no longer available.'), {
        statusCode: 404,
      });
    }

    const weight = String(entry.weight || product.defaultWeight).trim();
    const variant = product.variants?.find((v) => v.weight === weight);
    const availableStock = variant ? variant.stock : product.stock;
    const price = variant ? variant.price : product.basePrice;

    if (availableStock < quantity) {
      throw Object.assign(
        new Error(
          `Insufficient stock for ${product.name} (${weight}). Available: ${availableStock}.`
        ),
        { statusCode: 400 }
      );
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      weight,
      quantity,
      price,
    });
  }

  return orderItems;
};

const deductInventory = async (orderItems) => {
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    if (product.variants && product.variants.length > 0) {
      const variant = product.variants.find((v) => v.weight === item.weight);
      if (variant) {
        variant.stock = Math.max(0, variant.stock - item.quantity);
      }
      product.stock = product.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    } else {
      product.stock = Math.max(0, product.stock - item.quantity);
    }

    await product.save();
  }
};

// @desc    Create a new order (COD creates confirmed/pending order; RAZORPAY returns real Razorpay order)
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, notes } = req.body;

    const addressErr = validateShippingAddress(shippingAddress);
    if (addressErr) return res.status(400).json({ message: addressErr });

    if (!['COD', 'RAZORPAY'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Invalid payment method selected.' });
    }

    const orderItems = await buildValidatedOrderItems(items);
    const itemsPrice = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingConfig = await getShippingConfig(Setting);
    const shippingCharge = calculateShipping(itemsPrice, shippingConfig);
    const totalPrice = itemsPrice + shippingCharge;

    let razorpayOrder = null;
    if (paymentMethod === 'RAZORPAY') {
      const rzp = getRazorpayInstance();
      if (!rzp) {
        return res.status(503).json({
          message:
            'Online payment (Razorpay) is not configured yet on this server. Please configure test keys in server/.env or choose Cash on Delivery.',
        });
      }

      razorpayOrder = await rzp.orders.create({
        amount: Math.round(totalPrice * 100), // paise
        currency: 'INR',
        receipt: generateOrderNumber(),
      });
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        name: shippingAddress.name.trim(),
        email: shippingAddress.email.trim().toLowerCase(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        pincode: shippingAddress.pincode.trim(),
      },
      paymentMethod,
      paymentStatus: 'Pending',
      paymentDetails: razorpayOrder ? { razorpayOrderId: razorpayOrder.id } : undefined,
      itemsPrice,
      shippingCharge,
      totalPrice,
      orderStatus: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note:
            paymentMethod === 'COD'
              ? 'Order placed with Cash on Delivery.'
              : 'Awaiting Razorpay payment verification.',
        },
      ],
      notes: notes ? String(notes).trim().slice(0, 500) : '',
    });

    // For COD, reserve stock and clear cart immediately.
    // For Razorpay, deduct stock & clear cart strictly AFTER signature verification.
    if (paymentMethod === 'COD') {
      await deductInventory(orderItems);
      await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
    }

    res.status(201).json({
      message:
        paymentMethod === 'COD'
          ? 'Order placed successfully.'
          : 'Razorpay order initialized. Complete payment to confirm.',
      order,
      ...(razorpayOrder
        ? {
            razorpay: {
              keyId: process.env.RAZORPAY_KEY_ID,
              orderId: razorpayOrder.id,
              amount: razorpayOrder.amount,
              currency: razorpayOrder.currency,
            },
          }
        : {}),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
};

// @desc    Verify Razorpay payment signature on backend
// @route   POST /api/orders/:id/verify-payment
// @access  Private
export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to verify this order.' });
    }

    if (order.paymentMethod !== 'RAZORPAY') {
      return res.status(400).json({ message: 'This order does not use online payment.' });
    }

    if (order.paymentStatus === 'Paid') {
      return res.json({ message: 'Payment already verified.', order });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret || secret.includes('your_razorpay_key_secret')) {
      return res.status(503).json({ message: 'Razorpay verification secret is not configured.' });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Incomplete Razorpay payment verification payload.' });
    }

    if (order.paymentDetails?.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ message: 'Payment order ID does not match this order.' });
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(razorpay_signature, 'utf8');
    const expectedBuffer = Buffer.from(generatedSignature, 'utf8');
    const isValid =
      sigBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      order.paymentStatus = 'Failed';
      order.statusHistory.push({
        status: order.orderStatus,
        note: 'Online payment signature verification failed.',
      });
      await order.save();
      return res.status(400).json({ message: 'Payment signature verification failed.' });
    }

    order.paymentStatus = 'Paid';
    order.orderStatus = 'Confirmed';
    order.paymentDetails = {
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paidAt: new Date(),
    };
    order.statusHistory.push({
      status: 'Confirmed',
      note: 'Razorpay payment verified and order confirmed.',
    });

    await order.save();
    await deductInventory(order.items);
    await Cart.findOneAndUpdate({ user: order.user }, { $set: { items: [] } });

    res.json({ message: 'Payment verified and order confirmed.', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone').lean();
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const ownerId = order.user?._id || order.user;
    if (String(ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to view this order.' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel own pending order
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to cancel this order.' });
    }

    if (!['Pending', 'Confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ message: 'Orders that are already processing or shipped cannot be cancelled.' });
    }

    const shouldRestock = order.paymentMethod === 'COD' || order.paymentStatus === 'Paid';
    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      note: 'Cancelled by customer.',
    });
    await order.save();

    if (shouldRestock) {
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

    res.json({ message: 'Order cancelled successfully.', order });
  } catch (error) {
    next(error);
  }
};
