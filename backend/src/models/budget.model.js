import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: 'User', required: true },
    categoryId: { type: ObjectId, ref: 'Category', required: true },
    // "YYYY-MM"
    month: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
    limitAmount: { type: Number, required: true, min: 0.01 },
  },
  { timestamps: true }
);

// One budget per user, category and month.
budgetSchema.index({ userId: 1, month: 1, categoryId: 1 }, { unique: true });

export const Budget = mongoose.model('Budget', budgetSchema);
