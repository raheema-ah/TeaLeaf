import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'store',
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: '',
    },
    supportEmail: {
      type: String,
      trim: true,
      default: '',
    },
    freeShippingThreshold: {
      type: Number,
      default: 499,
      min: 0,
    },
    standardShippingCharge: {
      type: Number,
      default: 49,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Setting', settingSchema);
