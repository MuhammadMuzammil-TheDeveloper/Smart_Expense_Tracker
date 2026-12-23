import mongoose from 'mongoose';
import { CATEGORY_TYPES } from './category.model.js';

// Keep in step with frontend/src/features/transactions/paymentMethods.js
export const PAYMENT_METHODS = Object.freeze([
  'cash',
  'card',
  'bank-transfer',
  'mobile-wallet',
  'other',
]);

const { ObjectId } = mongoose.Schema.Types;

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: 'User', required: true },
    categoryId: { type: ObjectId, ref: 'Category', required: true },
    // Always the type of the category. Stored here too, so totals need no second lookup.
    type: { type: String, enum: CATEGORY_TYPES, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    date: { type: Date, required: true },
    note: { type: String, trim: true, maxlength: 200, default: '' },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: 'cash' },
  },
  { timestamps: true }
);

// Lists and monthly totals of one user.
transactionSchema.index({ userId: 1, date: -1 });
// "Is this category still in use?"
transactionSchema.index({ userId: 1, categoryId: 1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
