import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 60 },
    targetAmount: { type: Number, required: true, min: 0.01 },
    savedAmount: { type: Number, default: 0, min: 0 },
    // Midnight UTC of the day, see utils/calendarDate.js
    targetDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Goal = mongoose.model('Goal', goalSchema);
