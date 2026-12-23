import mongoose from 'mongoose';

export const CATEGORY_TYPES = Object.freeze(['expense', 'income']);

// Names of the icons the frontend can draw. Keep in step with
// frontend/src/features/categories/categoryIcons.js
export const CATEGORY_ICONS = Object.freeze([
  'utensils',
  'shopping-bag',
  'bus',
  'house',
  'receipt',
  'smartphone',
  'graduation-cap',
  'heart-pulse',
  'dumbbell',
  'clapperboard',
  'plane',
  'paw-print',
  'gift',
  'briefcase',
  'laptop',
  'wallet',
  'trending-up',
  'piggy-bank',
  'tag',
]);

// Compares names without looking at upper and lower case: "Food" equals "food".
export const NAME_COLLATION = Object.freeze({ locale: 'en', strength: 2 });

const categorySchema = new mongoose.Schema(
  {
    // null marks a default category, which every user can see.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true, maxlength: 30 },
    type: { type: String, enum: CATEGORY_TYPES, required: true },
    icon: { type: String, enum: CATEGORY_ICONS, default: 'tag' },
  },
  { timestamps: true }
);

// One owner cannot have the same name twice within a type.
categorySchema.index(
  { userId: 1, type: 1, name: 1 },
  { unique: true, collation: NAME_COLLATION }
);

export const Category = mongoose.model('Category', categorySchema);
