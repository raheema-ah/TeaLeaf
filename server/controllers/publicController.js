import Newsletter from '../models/Newsletter.js';
import Contact from '../models/Contact.js';
import Setting from '../models/Setting.js';

// @desc    Subscribe email to TeaLeaf newsletter
// @route   POST /api/newsletter
// @access  Public
export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const normalized = String(email).trim().toLowerCase();
    const existing = await Newsletter.findOne({ email: normalized });
    if (existing) {
      if (!existing.isSubscribed) {
        existing.isSubscribed = true;
        await existing.save();
        return res.json({ message: 'Welcome back! Your newsletter subscription is active again.' });
      }
      return res.status(200).json({ message: 'You are already subscribed to TeaLeaf updates.' });
    }

    await Newsletter.create({ email: normalized });
    res.status(201).json({ message: 'Thank you for subscribing to TeaLeaf.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit contact form enquiry
// @route   POST /api/contact
// @access  Public
export const submitContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Name, email, subject, and message are required.' });
    }

    const entry = await Contact.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : '',
      subject: String(subject).trim(),
      message: String(message).trim(),
    });

    res.status(201).json({
      message: 'Thank you for reaching out. Our team will respond to your enquiry shortly.',
      id: entry._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Public store config (WhatsApp number, shipping threshold, support email)
// @route   GET /api/config/public
// @access  Public
export const getPublicConfig = async (_req, res, next) => {
  try {
    const doc = await Setting.findOne({ key: 'store' }).lean();
    res.json({
      whatsappNumber: doc?.whatsappNumber || process.env.WHATSAPP_NUMBER || '',
      supportEmail: doc?.supportEmail || process.env.SUPPORT_EMAIL || '',
      freeShippingThreshold:
        typeof doc?.freeShippingThreshold === 'number'
          ? doc.freeShippingThreshold
          : Number(process.env.FREE_SHIPPING_THRESHOLD) || 499,
      standardShippingCharge:
        typeof doc?.standardShippingCharge === 'number'
          ? doc.standardShippingCharge
          : Number(process.env.STANDARD_SHIPPING_CHARGE) || 49,
      razorpayConfigured:
        Boolean(process.env.RAZORPAY_KEY_ID) &&
        !String(process.env.RAZORPAY_KEY_ID).includes('your_key_id'),
    });
  } catch (error) {
    next(error);
  }
};
