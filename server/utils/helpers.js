import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

export const slugify = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TL-${datePart}-${randomPart}`;
};

export const getShippingConfig = async (SettingModel) => {
  const envThreshold = Number(process.env.FREE_SHIPPING_THRESHOLD);
  const envCharge = Number(process.env.STANDARD_SHIPPING_CHARGE);
  const defaults = {
    freeShippingThreshold: Number.isFinite(envThreshold) ? envThreshold : 499,
    standardShippingCharge: Number.isFinite(envCharge) ? envCharge : 49,
  };

  if (!SettingModel) return defaults;

  const doc = await SettingModel.findOne({ key: 'store' }).lean();
  if (!doc) return defaults;

  return {
    freeShippingThreshold:
      typeof doc.freeShippingThreshold === 'number'
        ? doc.freeShippingThreshold
        : defaults.freeShippingThreshold,
    standardShippingCharge:
      typeof doc.standardShippingCharge === 'number'
        ? doc.standardShippingCharge
        : defaults.standardShippingCharge,
    whatsappNumber: doc.whatsappNumber || process.env.WHATSAPP_NUMBER || '',
    supportEmail: doc.supportEmail || process.env.SUPPORT_EMAIL || '',
  };
};

export const calculateShipping = (itemsPrice, config) => {
  if (itemsPrice <= 0) return 0;
  return itemsPrice >= config.freeShippingThreshold ? 0 : config.standardShippingCharge;
};
