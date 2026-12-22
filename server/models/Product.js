import mongoose from 'mongoose';

const weightVariantSchema = new mongoose.Schema(
  {
    weight: {
      type: String,
      required: true,
      trim: true, // e.g., "100g", "250g", "500g", "1kg", "Standard Box"
    },
    price: {
      type: Number,
      required: true,
      min: [1, 'Price must be at least 1'],
    },
    compareAtPrice: {
      type: Number,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    sku: {
      type: String,
      trim: true,
    },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [260, 'Short description cannot exceed 260 characters'],
    },
    description: {
      type: String,
      required: [true, 'Full product description is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [1, 'Price must be greater than zero'],
    },
    defaultWeight: {
      type: String,
      required: true,
      trim: true,
      default: '250g',
    },
    variants: {
      type: [weightVariantSchema],
      default: [],
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
    },
    ingredients: {
      type: String,
      trim: true,
      default: '',
    },
    preparationInstructions: {
      type: String,
      trim: true,
      default: '',
    },
    origin: {
      type: String,
      trim: true,
      default: '',
    },
    tastingNotes: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Keep basePrice & total stock aligned with variants when variants exist
productSchema.pre('validate', function (next) {
  if (this.variants && this.variants.length > 0) {
    const defaultVariant =
      this.variants.find((v) => v.weight === this.defaultWeight) || this.variants[0];
    this.defaultWeight = defaultVariant.weight;
    this.basePrice = defaultVariant.price;
    this.stock = this.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  }
  next();
});

productSchema.index({ name: 'text', shortDescription: 'text', tags: 'text' });

export default mongoose.model('Product', productSchema);
