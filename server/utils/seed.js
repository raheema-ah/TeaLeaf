import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';

const CATEGORIES = [
  {
    name: 'Tea',
    slug: 'tea',
    description: 'Robust Indian black and orthodox Assam teas for every morning ritual.',
    image: '/images/assam-tea.jpg',
    featuredOnHome: true,
    displayOrder: 1,
  },
  {
    name: 'Coffee',
    slug: 'coffee',
    description: 'Aromatic roasted coffee powder and smooth instant blends.',
    image: 'https://images.unsplash.com/photo-1646908499080-e412060bcfe2?auto=format&fit=crop&w=900&q=80',
    featuredOnHome: true,
    displayOrder: 2,
  },
  {
    name: 'Green Tea',
    slug: 'green-tea',
    description: 'Delicate whole-leaf green teas crafted for a clean, crisp infusion.',
    image: '/images/green-tea.jpg',
    featuredOnHome: true,
    displayOrder: 3,
  },
  {
    name: 'Herbal Tea',
    slug: 'herbal-tea',
    description: 'Botanical infusions with blossoms, herbs, and gentle aromatic notes.',
    image: '/images/herbal-tea.jpg',
    featuredOnHome: true,
    displayOrder: 4,
  },
  {
    name: 'Masala Tea',
    slug: 'masala-tea',
    description: 'Classic Indian chai blends layered with warm, fragrant whole spices.',
    image: '/images/masala-tea.jpg',
    featuredOnHome: true,
    displayOrder: 5,
  },
  {
    name: 'Gift Sets',
    slug: 'gift-sets',
    description: 'Curated tea hampers and duo packs dressed for thoughtful gifting.',
    image: 'https://images.unsplash.com/photo-1544377208-215a63786183?auto=format&fit=crop&w=900&q=80',
    featuredOnHome: true,
    displayOrder: 6,
  },
];

const buildProducts = (catMap) => [
  {
    name: 'Classic Assam Tea',
    slug: 'classic-assam-tea',
    shortDescription: 'Full-bodied malty Assam tea crafted for a bold, amber-rich daily cup.',
    description:
      'Selected for depth of flavour and brisk finish, Classic Assam Tea brews into a bright coppery liquor that tastes wonderful on its own or simmered gently with milk. Ideal as your dependable morning cup.',
    category: catMap.tea,
    images: ['/images/assam-tea.jpg', '/images/cardamom-tea.jpg'],
    defaultWeight: '250g',
    variants: [
      { weight: '100g', price: 95, stock: 35, sku: 'TL-ASM-100' },
      { weight: '250g', price: 180, stock: 42, sku: 'TL-ASM-250' },
      { weight: '500g', price: 340, stock: 24, sku: 'TL-ASM-500' },
      { weight: '1kg', price: 650, stock: 12, sku: 'TL-ASM-1000' },
    ],
    lowStockThreshold: 10,
    ingredients: '100% Assam black tea.',
    preparationInstructions:
      'Bring fresh water to a rolling boil. Add 1 teaspoon per cup, steep for 3–4 minutes for black tea or simmer with milk and sweetener to taste. Strain and serve warm.',
    origin: 'Assam, India',
    tastingNotes: ['Malty', 'Rich Amber', 'Brisk'],
    tags: ['tea', 'tea powder', 'black tea', 'assam', 'morning'],
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    name: 'Premium Coffee Powder',
    slug: 'premium-coffee-powder',
    shortDescription: 'Finely ground roasted coffee powder with deep aroma and lingering warmth.',
    description:
      'Our signature roast delivers a balanced, smooth body with roasted cocoa notes and a comforting aroma. Ground fresh in small demonstration batches for South Indian filter, French press, or pour-over brewing.',
    category: catMap.coffee,
    images: [
      'https://images.unsplash.com/photo-1646908499080-e412060bcfe2?auto=format&fit=crop&w=900&q=80',
      '/images/assam-tea.jpg',
    ],
    defaultWeight: '250g',
    variants: [
      { weight: '100g', price: 115, stock: 28, sku: 'TL-COF-100' },
      { weight: '250g', price: 220, stock: 36, sku: 'TL-COF-250' },
      { weight: '500g', price: 420, stock: 18, sku: 'TL-COF-500' },
      { weight: '1kg', price: 790, stock: 9, sku: 'TL-COF-1000' },
    ],
    lowStockThreshold: 10,
    ingredients: 'Roasted Indian coffee powder.',
    preparationInstructions:
      'Use 1.5–2 teaspoons of coffee powder per cup. Brew with hot water (92–95°C) using a filter, French press, or drip brewer. Enjoy black or blend with warm milk.',
    origin: 'South India',
    tastingNotes: ['Roasted Cocoa', 'Smooth', 'Aromatic'],
    tags: ['coffee', 'coffee powder', 'filter coffee', 'roasted'],
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    name: 'Organic Green Tea',
    slug: 'organic-green-tea',
    shortDescription: 'Light, smooth green tea leaves with a delicate grassy aroma and clean finish.',
    description:
      'Gently processed to preserve natural leaf brightness, Organic Green Tea brews to a pale golden-green liquor with crisp, mellow character and zero harsh bitterness when steeped thoughtfully.',
    category: catMap['green-tea'],
    images: ['/images/green-tea.jpg', '/images/herbal-tea.jpg'],
    defaultWeight: '100g',
    variants: [
      { weight: '100g', price: 190, stock: 40, sku: 'TL-GRN-100' },
      { weight: '250g', price: 430, stock: 22, sku: 'TL-GRN-250' },
      { weight: '500g', price: 820, stock: 11, sku: 'TL-GRN-500' },
      { weight: '1kg', price: 1550, stock: 6, sku: 'TL-GRN-1000' },
    ],
    lowStockThreshold: 10,
    ingredients: 'Whole-leaf green tea.',
    preparationInstructions:
      'Allow boiled water to cool for 2 minutes (about 80°C). Steep 1 teaspoon of leaves for 2–3 minutes. Strain and savour plain or with a hint of lemon.',
    origin: 'High-grown Indian estates',
    tastingNotes: ['Crisp', 'Delicate', 'Fresh'],
    tags: ['green tea', 'loose leaf', 'light'],
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    name: 'Masala Tea Blend',
    slug: 'masala-tea-blend',
    shortDescription: 'Classic Assam tea layered with cinnamon, cardamom, ginger, clove, and star anise.',
    description:
      'Inspired by timeless Indian kitchen rituals, Masala Tea Blend marries brisk tea leaves with warming aromatic spices. Every simmer fills the room with comforting notes of freshly cracked spice.',
    category: catMap['masala-tea'],
    images: ['/images/masala-tea.jpg', '/images/cardamom-tea.jpg'],
    defaultWeight: '250g',
    variants: [
      { weight: '100g', price: 110, stock: 34, sku: 'TL-MAS-100' },
      { weight: '250g', price: 210, stock: 45, sku: 'TL-MAS-250' },
      { weight: '500g', price: 395, stock: 20, sku: 'TL-MAS-500' },
      { weight: '1kg', price: 760, stock: 8, sku: 'TL-MAS-1000' },
    ],
    lowStockThreshold: 10,
    ingredients: 'Assam tea, cinnamon, green cardamom, dried ginger, clove, black pepper, star anise.',
    preparationInstructions:
      'Simmer half a cup of water with 1 teaspoon Masala Tea Blend for 2 minutes. Add half a cup of milk and sweetener if preferred, bring to a gentle boil, strain, and serve hot.',
    origin: 'Blended in India',
    tastingNotes: ['Spiced', 'Warming', 'Bold'],
    tags: ['masala tea', 'chai', 'spiced tea', 'indian chai'],
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    name: 'Cardamom Tea',
    slug: 'cardamom-tea',
    shortDescription: 'Fragrant black tea infused with aromatic crushed green cardamom pods.',
    description:
      'Balanced, floral, and wonderfully soothing, Cardamom Tea brings together brisk Assam leaves and the unmistakable sweetness of green cardamom. Designed for unhurried mornings and welcoming evenings.',
    category: catMap['masala-tea'],
    images: ['/images/cardamom-tea.jpg', '/images/masala-tea.jpg'],
    defaultWeight: '250g',
    variants: [
      { weight: '100g', price: 120, stock: 29, sku: 'TL-CRD-100' },
      { weight: '250g', price: 230, stock: 30, sku: 'TL-CRD-250' },
      { weight: '500g', price: 435, stock: 16, sku: 'TL-CRD-500' },
      { weight: '1kg', price: 820, stock: 7, sku: 'TL-CRD-1000' },
    ],
    lowStockThreshold: 10,
    ingredients: 'Assam black tea, green cardamom pods.',
    preparationInstructions:
      'Add 1 teaspoon to boiling water and simmer for 2 minutes. Add milk and sugar to taste, simmer briefly until fragrant, strain, and serve.',
    origin: 'Assam & Kerala blend',
    tastingNotes: ['Floral', 'Sweet Spice', 'Comforting'],
    tags: ['cardamom tea', 'elaichi chai', 'tea'],
    isBestSeller: false,
    isNewArrival: true,
  },
  {
    name: 'Instant Coffee',
    slug: 'instant-coffee',
    shortDescription: 'Quick-dissolving rich roasted coffee granules for effortless everyday cups.',
    description:
      'Crafted for busy mornings without giving up a smooth, comforting coffee profile. Simply stir into hot water or warm milk for a fragrant cup in seconds.',
    category: catMap.coffee,
    images: [
      'https://images.unsplash.com/photo-1646908499080-e412060bcfe2?auto=format&fit=crop&w=900&q=80',
    ],
    defaultWeight: '100g',
    variants: [
      { weight: '100g', price: 160, stock: 50, sku: 'TL-INS-100' },
      { weight: '250g', price: 365, stock: 26, sku: 'TL-INS-250' },
      { weight: '500g', price: 690, stock: 10, sku: 'TL-INS-500' },
    ],
    lowStockThreshold: 10,
    ingredients: '100% soluble instant coffee granules.',
    preparationInstructions:
      'Add 1 teaspoon of Instant Coffee to hot water or hot milk. Stir well and sweeten as desired. Works equally well shaken over ice for cold coffee.',
    origin: 'India',
    tastingNotes: ['Smooth', 'Creamy', 'Balanced'],
    tags: ['instant coffee', 'coffee', 'quick brew'],
    isBestSeller: false,
    isNewArrival: true,
  },
  {
    name: 'Herbal Green Blend',
    slug: 'herbal-green-blend',
    shortDescription: 'Calming green tea mingled with chamomile blossoms, tulsi, lemongrass, and rose.',
    description:
      'A gentle, aromatic botanical blend created for quiet pauses through the day. Sip the golden infusion warm in the late afternoon or whenever you crave a soft floral cup.',
    category: catMap['herbal-tea'],
    images: ['/images/herbal-tea.jpg', '/images/green-tea.jpg'],
    defaultWeight: '100g',
    variants: [
      { weight: '100g', price: 200, stock: 25, sku: 'TL-HRB-100' },
      { weight: '250g', price: 460, stock: 14, sku: 'TL-HRB-250' },
      { weight: '500g', price: 880, stock: 8, sku: 'TL-HRB-500' },
    ],
    lowStockThreshold: 10,
    ingredients: 'Green tea, chamomile petals, tulsi leaves, lemongrass, dried rose petals.',
    preparationInstructions:
      'Steep 1 teaspoon in hot water (about 85°C) for 3 minutes. Strain and enjoy pure to appreciate the layered floral notes.',
    origin: 'Blended in India',
    tastingNotes: ['Floral', 'Citrusy', 'Gentle'],
    tags: ['herbal tea', 'green tea', 'botanical', 'chamomile'],
    isBestSeller: false,
    isNewArrival: true,
  },
  {
    name: 'Premium Tea Gift Box',
    slug: 'premium-tea-gift-box',
    shortDescription: 'An elegant keepsake hamper pairing our signature teas for thoughtful gifting.',
    description:
      'Thoughtfully curated inside a forest-green keepsake box finished with warm gold detailing. Includes tasting portions of Classic Assam Tea, Masala Tea Blend, and Organic Green Tea—ready to present for festivals, celebrations, or corporate gifting.',
    category: catMap['gift-sets'],
    images: [
      'https://images.unsplash.com/photo-1544377208-215a63786183?auto=format&fit=crop&w=900&q=80',
      '/images/masala-tea.jpg',
      '/images/green-tea.jpg',
    ],
    defaultWeight: 'Gift Box (3 x 75g)',
    variants: [
      { weight: 'Gift Box (3 x 75g)', price: 499, stock: 19, sku: 'TL-GFT-STD' },
      { weight: 'Grand Hamper (3 x 150g)', price: 899, stock: 7, sku: 'TL-GFT-GRD' },
    ],
    lowStockThreshold: 8,
    ingredients: 'Assam black tea, spiced masala tea blend, and whole-leaf green tea.',
    preparationInstructions:
      'Each inner caddy includes its own brewing notes tailored to the leaf style inside.',
    origin: 'Curated in India',
    tastingNotes: ['Festive', 'Balanced Trio', 'Keepsake'],
    tags: ['gift box', 'gift hamper', 'gifting', 'combo'],
    isBestSeller: true,
    isNewArrival: true,
  },
];

const seed = async () => {
  await connectDB();

  console.log('Seeding categories...');
  const catMap = {};
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    catMap[cat.slug] = doc._id;
  }

  console.log('Seeding products...');
  const products = buildProducts(catMap);
  for (const item of products) {
    const existing = await Product.findOne({ slug: item.slug });
    if (!existing) {
      await Product.create(item);
      console.log(`  + Created: ${item.name}`);
    } else {
      console.log(`  = Skipped existing: ${item.name}`);
    }
  }

  console.log('Ensuring default store settings...');
  await Setting.findOneAndUpdate(
    { key: 'store' },
    {
      $setOnInsert: {
        key: 'store',
        whatsappNumber: process.env.WHATSAPP_NUMBER || '',
        supportEmail: process.env.SUPPORT_EMAIL || 'hello@tealeaf.example',
        freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD) || 499,
        standardShippingCharge: Number(process.env.STANDARD_SHIPPING_CHARGE) || 49,
      },
    },
    { upsert: true }
  );

  // Create admin account strictly from env variables (never hard-code weak real credentials)
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (adminEmail && adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME || 'TeaLeaf Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`  + Created admin account for ${adminEmail}`);
    } else {
      existingAdmin.role = 'admin';
      existingAdmin.password = adminPassword;
      if (process.env.ADMIN_NAME) {
        existingAdmin.name = process.env.ADMIN_NAME;
      }
      await existingAdmin.save();
      console.log(`  ~ Updated admin role & password for ${adminEmail}`);
    }
  } else {
    console.log('  ! Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env to seed an admin account.');
  }

  console.log('Seeding complete.');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
