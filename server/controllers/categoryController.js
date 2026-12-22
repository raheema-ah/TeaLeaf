import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { slugify } from '../utils/helpers.js';

// @desc    Get all categories with product counts
// @route   GET /api/categories
// @access  Public
export const getCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    res.json({ categories: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Create category (Admin)
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = async (req, res, next) => {
  try {
    const { name, description, image, featuredOnHome, displayOrder } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    const slug = slugify(name);
    const exists = await Category.findOne({ $or: [{ slug }, { name: name.trim() }] });
    if (exists) {
      return res.status(409).json({ message: 'A category with this name already exists.' });
    }

    const category = await Category.create({
      name: String(name).trim(),
      slug,
      description: description ? String(description).trim() : '',
      image: image ? String(image).trim() : '/images/assam-tea.jpg',
      featuredOnHome: featuredOnHome !== false,
      displayOrder: Number(displayOrder) || 0,
    });

    res.status(201).json({ message: 'Category created successfully.', category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category (Admin)
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });

    const { name, description, image, featuredOnHome, displayOrder } = req.body;
    if (name && String(name).trim()) {
      category.name = String(name).trim();
      category.slug = slugify(name);
    }
    if (description !== undefined) category.description = String(description).trim();
    if (image !== undefined) category.image = String(image).trim();
    if (featuredOnHome !== undefined) category.featuredOnHome = Boolean(featuredOnHome);
    if (displayOrder !== undefined) category.displayOrder = Number(displayOrder) || 0;

    await category.save();
    res.json({ message: 'Category updated successfully.', category });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category (Admin)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = async (req, res, next) => {
  try {
    const usedCount = await Product.countDocuments({ category: req.params.id });
    if (usedCount > 0) {
      return res.status(400).json({
        message: `Cannot delete category while ${usedCount} product(s) belong to it.`,
      });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
