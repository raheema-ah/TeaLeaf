import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { slugify } from '../utils/helpers.js';

const parseVariants = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const parseList = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean).map((s) => String(s).trim());
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter(Boolean).map((s) => String(s).trim());
  } catch {
    // Fall back to comma-separated string
  }
  return String(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

// @desc    Get all products with search, filter, sort, pagination
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
      bestSeller,
      newArrival,
      includeInactive,
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {};

    // Only allow admins (when explicitly requested) to see inactive products
    const allowInactive =
      includeInactive === 'true' && req.user && req.user.role === 'admin';
    if (!allowInactive) {
      filter.isActive = true;
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { shortDescription: { $regex: q, $options: 'i' } },
        { tags: { $elemMatch: { $regex: q, $options: 'i' } } },
      ];
    }

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: String(category).toLowerCase() }).lean();
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json({ products: [], total: 0, page: 1, pages: 0 });
        }
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.basePrice = {};
      if (minPrice !== undefined && minPrice !== '') filter.basePrice.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.basePrice.$lte = Number(maxPrice);
    }

    if (bestSeller === 'true') filter.isBestSeller = true;
    if (newArrival === 'true') filter.isNewArrival = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { basePrice: 1 };
    else if (sort === 'price_desc') sortObj = { basePrice: -1 };
    else if (sort === 'popular') sortObj = { isBestSeller: -1, numReviews: -1, createdAt: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID or slug, including reviews & related products
// @route   GET /api/products/:id
// @access  Public
export const getProductByIdOrSlug = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };

    const product = await Product.findOne(query).populate('category', 'name slug description').lean();
    if (!product || (!product.isActive && (!req.user || req.user.role !== 'admin'))) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const [reviews, relatedProducts] = await Promise.all([
      Review.find({ product: product._id }).sort({ createdAt: -1 }).lean(),
      Product.find({
        _id: { $ne: product._id },
        isActive: true,
        category: product.category?._id || product.category,
      })
        .populate('category', 'name slug')
        .limit(4)
        .lean(),
    ]);

    res.json({ product, reviews, relatedProducts });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      shortDescription,
      description,
      category,
      basePrice,
      defaultWeight,
      variants,
      stock,
      lowStockThreshold,
      ingredients,
      preparationInstructions,
      origin,
      tastingNotes,
      tags,
      isBestSeller,
      isNewArrival,
      isActive,
      imageUrls,
    } = req.body;

    if (!name || !shortDescription || !description || !category) {
      return res
        .status(400)
        .json({ message: 'Name, short description, description, and category are required.' });
    }

    const categoryDoc = mongoose.Types.ObjectId.isValid(category)
      ? await Category.findById(category)
      : await Category.findOne({ slug: String(category).toLowerCase() });

    if (!categoryDoc) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    const uploadedImages = Array.isArray(req.files)
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    const existingUrls = parseList(imageUrls);
    const images = [...uploadedImages, ...existingUrls];

    if (images.length === 0) {
      return res.status(400).json({ message: 'Please provide at least one product image.' });
    }

    const parsedVariants = parseVariants(variants).map((v) => ({
      weight: String(v.weight).trim(),
      price: Number(v.price),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      stock: Number(v.stock) || 0,
      sku: v.sku ? String(v.sku).trim() : undefined,
    }));

    const baseSlug = slugify(name);
    let slug = baseSlug;
    let counter = 1;
    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const product = await Product.create({
      name: String(name).trim(),
      slug,
      shortDescription: String(shortDescription).trim(),
      description: String(description).trim(),
      category: categoryDoc._id,
      images,
      basePrice: Number(basePrice) || parsedVariants[0]?.price || 1,
      defaultWeight: defaultWeight || parsedVariants[0]?.weight || '250g',
      variants: parsedVariants,
      stock: Number(stock) || 0,
      lowStockThreshold: lowStockThreshold !== undefined ? Number(lowStockThreshold) : 10,
      ingredients: ingredients ? String(ingredients).trim() : '',
      preparationInstructions: preparationInstructions ? String(preparationInstructions).trim() : '',
      origin: origin ? String(origin).trim() : '',
      tastingNotes: parseList(tastingNotes),
      tags: parseList(tags),
      isBestSeller: isBestSeller === true || isBestSeller === 'true',
      isNewArrival: isNewArrival === true || isNewArrival === 'true',
      isActive: isActive !== false && isActive !== 'false',
    });

    const populated = await product.populate('category', 'name slug');
    res.status(201).json({ message: 'Product created successfully.', product: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const {
      name,
      shortDescription,
      description,
      category,
      basePrice,
      defaultWeight,
      variants,
      stock,
      lowStockThreshold,
      ingredients,
      preparationInstructions,
      origin,
      tastingNotes,
      tags,
      isBestSeller,
      isNewArrival,
      isActive,
      imageUrls,
    } = req.body;

    if (name !== undefined && String(name).trim()) {
      product.name = String(name).trim();
    }
    if (shortDescription !== undefined) product.shortDescription = String(shortDescription).trim();
    if (description !== undefined) product.description = String(description).trim();

    if (category) {
      const catDoc = mongoose.Types.ObjectId.isValid(category)
        ? await Category.findById(category)
        : await Category.findOne({ slug: String(category).toLowerCase() });
      if (!catDoc) return res.status(400).json({ message: 'Invalid category.' });
      product.category = catDoc._id;
    }

    if (variants !== undefined) {
      const parsed = parseVariants(variants);
      product.variants = parsed.map((v) => ({
        weight: String(v.weight).trim(),
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
        stock: Number(v.stock) || 0,
        sku: v.sku ? String(v.sku).trim() : undefined,
      }));
    }

    if (basePrice !== undefined) product.basePrice = Number(basePrice);
    if (defaultWeight !== undefined) product.defaultWeight = String(defaultWeight).trim();
    if (stock !== undefined) product.stock = Number(stock);
    if (lowStockThreshold !== undefined) product.lowStockThreshold = Number(lowStockThreshold);
    if (ingredients !== undefined) product.ingredients = String(ingredients).trim();
    if (preparationInstructions !== undefined)
      product.preparationInstructions = String(preparationInstructions).trim();
    if (origin !== undefined) product.origin = String(origin).trim();
    if (tastingNotes !== undefined) product.tastingNotes = parseList(tastingNotes);
    if (tags !== undefined) product.tags = parseList(tags);
    if (isBestSeller !== undefined)
      product.isBestSeller = isBestSeller === true || isBestSeller === 'true';
    if (isNewArrival !== undefined)
      product.isNewArrival = isNewArrival === true || isNewArrival === 'true';
    if (isActive !== undefined) product.isActive = isActive === true || isActive === 'true';

    const uploadedImages = Array.isArray(req.files)
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    if (imageUrls !== undefined || uploadedImages.length > 0) {
      const keptUrls = imageUrls !== undefined ? parseList(imageUrls) : product.images;
      const merged = [...keptUrls, ...uploadedImages];
      if (merged.length > 0) product.images = merged;
    }

    await product.save();
    const populated = await product.populate('category', 'name slug');
    res.json({ message: 'Product updated successfully.', product: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    await Review.deleteMany({ product: product._id });
    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add or update a customer review for a product
// @route   POST /api/products/:id/reviews
// @access  Private
export const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const ratingNum = Number(rating);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ message: 'Please provide a rating between 1 and 5.' });
    }
    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: 'Please write a brief review comment.' });
    }

    let review = await Review.findOne({ product: product._id, user: req.user._id });
    if (review) {
      review.rating = ratingNum;
      review.comment = String(comment).trim();
      review.name = req.user.name;
      await review.save();
    } else {
      review = await Review.create({
        product: product._id,
        user: req.user._id,
        name: req.user.name,
        rating: ratingNum,
        comment: String(comment).trim(),
      });
    }

    const allReviews = await Review.find({ product: product._id }).lean();
    product.numReviews = allReviews.length;
    product.rating =
      allReviews.length > 0
        ? Number((allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(1))
        : 0;
    await product.save();

    res.status(201).json({
      message: 'Thank you for sharing your review.',
      review,
      rating: product.rating,
      numReviews: product.numReviews,
    });
  } catch (error) {
    next(error);
  }
};
