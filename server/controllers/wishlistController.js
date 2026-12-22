import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';

// @desc    Get logged-in user's wishlist
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = async (req, res, next) => {
  try {
    const doc = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'products',
      match: { isActive: true },
      populate: { path: 'category', select: 'name slug' },
    });
    res.json({ products: doc ? doc.products : [] });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle product in wishlist
// @route   POST /api/wishlist/toggle
// @access  Private
export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    let doc = await Wishlist.findOne({ user: req.user._id });
    if (!doc) {
      doc = new Wishlist({ user: req.user._id, products: [] });
    }

    const exists = doc.products.some((id) => String(id) === String(productId));
    if (exists) {
      doc.products = doc.products.filter((id) => String(id) !== String(productId));
    } else {
      doc.products.push(productId);
    }

    await doc.save();
    await doc.populate({
      path: 'products',
      match: { isActive: true },
      populate: { path: 'category', select: 'name slug' },
    });

    res.json({
      message: exists ? 'Removed from wishlist.' : 'Added to wishlist.',
      added: !exists,
      products: doc.products,
    });
  } catch (error) {
    next(error);
  }
};
