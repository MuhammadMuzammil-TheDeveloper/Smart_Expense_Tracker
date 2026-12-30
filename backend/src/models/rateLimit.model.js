import mongoose from 'mongoose';

// Counts requests for the limits that all running copies of the app share.
const rateLimitSchema = new mongoose.Schema(
  {
    // Name of the limit and a hash of the address or email, so neither is stored readable.
    _id: String,
    hits: { type: Number, required: true },
    // MongoDB removes the document soon after this time.
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { versionKey: false }
);

export const RateLimit = mongoose.model('RateLimit', rateLimitSchema);
