import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';
import { calculateShipping, getShippingConfig } from '../utils/helpers.js';

const formatCartResponse = async (cart) => {
  const shippingConfig = await getShippingConfig(Setting);
  if (!cart) {
    return {
      items: [],
      subtotal: 0,
      shippingCharge: 0,
      total: 0,
      freeShippingThreshold: shippingConfig.freeShippingThreshold,
      itemCount: 0,
    };
  }

  await cart.populate({
    path: 'items.product',
    select: 'name slug images basePrice defaultWeight variants stock isActive',
  });

  // Remove items referencing deleted or inactive products
  const validItems = cart.items.filter((i) => i.product && i.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const enrichedItems = validItems.map((item) => {
    const prod = item.product;
    const variant = prod.variants?.find((v) => v.weight === item.weight);
    const unitPrice = variant ? variant.price : prod.basePrice;
    const availableStock = variant ? variant.stock : prod.stock;

    return {
      _id: item._id,
      product: {
        _id: prod._id,
        name: prod.name,
        slug: prod.slug,
        image: prod.images[0],
        images: prod.images,
        variants: prod.variants,
        defaultWeight: prod.defaultWeight,
        basePrice: prod.basePrice,
      },
      weight: item.weight,
      quantity: item.quantity,
      unitPrice,
      availableStock,
      lineTotal: unitPrice * item.quantity,
    };
  });

  const subtotal = enrichedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingCharge = calculateShipping(subtotal, shippingConfig);
  const itemCount = enrichedItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: enrichedItems,
    subtotal,
    shippingCharge,
    total: subtotal + shippingCharge,
    freeShippingThreshold: shippingConfig.freeShippingThreshold,
    itemCount,
  };
};

// @desc    Get logged-in user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    res.json(await formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res, next) => {
  try {
    const { productId, weight, quantity = 1 } = req.body;
    const qty = Math.max(1, Math.min(25, Number(quantity) || 1));

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found or unavailable.' });
    }

    const selectedWeight = weight || product.defaultWeight;
    const variant = product.variants?.find((v) => v.weight === selectedWeight);
    const availableStock = variant ? variant.stock : product.stock;
    const unitPrice = variant ? variant.price : product.basePrice;

    if (availableStock <= 0) {
      return res.status(400).json({ message: 'This product variant is currently out of stock.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existing = cart.items.find(
      (i) => String(i.product) === String(product._id) && i.weight === selectedWeight
    );

    if (existing) {
      const nextQty = Math.min(availableStock, 25, existing.quantity + qty);
      existing.quantity = nextQty;
      existing.unitPrice = unitPrice;
    } else {
      cart.items.push({
        product: product._id,
        weight: selectedWeight,
        quantity: Math.min(availableStock, qty),
        unitPrice,
      });
    }

    await cart.save();
    res.status(201).json(await formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity or weight
// @route   PUT /api/cart/:id
// @access  Private
export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity, weight } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found.' });

    const item = cart.items.id(req.params.id);
    if (!item) return res.status(404).json({ message: 'Cart item not found.' });

    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      cart.items.pull(item._id);
      await cart.save();
      return res.status(404).json({ message: 'Product is no longer available.' });
    }

    const nextWeight = weight || item.weight;
    const variant = product.variants?.find((v) => v.weight === nextWeight);
    const availableStock = variant ? variant.stock : product.stock;
    const unitPrice = variant ? variant.price : product.basePrice;

    if (availableStock <= 0) {
      return res.status(400).json({ message: 'Selected weight is currently out of stock.' });
    }

    const nextQty =
      quantity !== undefined ? Math.max(1, Math.min(25, availableStock, Number(quantity))) : Math.min(availableStock, item.quantity);

    // If changing weight matches another line item, merge them
    if (nextWeight !== item.weight) {
      const duplicate = cart.items.find(
        (i) =>
          String(i._id) !== String(item._id) &&
          String(i.product) === String(item.product) &&
          i.weight === nextWeight
      );
      if (duplicate) {
        duplicate.quantity = Math.min(availableStock, 25, duplicate.quantity + nextQty);
        duplicate.unitPrice = unitPrice;
        cart.items.pull(item._id);
      } else {
        item.weight = nextWeight;
        item.quantity = nextQty;
        item.unitPrice = unitPrice;
      }
    } else {
      item.quantity = nextQty;
      item.unitPrice = unitPrice;
    }

    await cart.save();
    res.json(await formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Remove cart item
// @route   DELETE /api/cart/:id
// @access  Private
export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found.' });

    cart.items = cart.items.filter((i) => String(i._id) !== String(req.params.id));
    await cart.save();
    res.json(await formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json(await formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

// @desc    Merge guest localStorage cart into user cart after login
// @route   POST /api/cart/merge
// @access  Private
export const mergeCart = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      const existingCart = await Cart.findOne({ user: req.user._id });
      return res.json(await formatCartResponse(existingCart));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    for (const incoming of items) {
      const productId = incoming.productId || incoming.product?._id;
      if (!productId) continue;
      const product = await Product.findById(productId);
      if (!product || !product.isActive) continue;

      const selectedWeight = incoming.weight || product.defaultWeight;
      const variant = product.variants?.find((v) => v.weight === selectedWeight);
      const availableStock = variant ? variant.stock : product.stock;
      if (availableStock <= 0) continue;

      const qty = Math.max(1, Math.min(25, availableStock, Number(incoming.quantity) || 1));
      const unitPrice = variant ? variant.price : product.basePrice;

      const existing = cart.items.find(
        (i) => String(i.product) === String(product._id) && i.weight === selectedWeight
      );
      if (existing) {
        existing.quantity = Math.min(availableStock, 25, existing.quantity + qty);
        existing.unitPrice = unitPrice;
      } else {
        cart.items.push({
          product: product._id,
          weight: selectedWeight,
          quantity: qty,
          unitPrice,
        });
      }
    }

    await cart.save();
    res.json(await formatCartResponse(cart));
  } catch (error) {
    next(error);
  }
};
