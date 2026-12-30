import { RateLimit } from '../models/rateLimit.model.js';
import { isDuplicateKeyError } from '../utils/mongoErrors.js';

// One atomic step, so simultaneous requests cannot slip past the limit. An expired count that
// MongoDB has not removed yet starts again.
const addHit = (id, windowMs) => {
  const now = new Date();
  const isActive = { $gt: ['$expiresAt', now] };
  return RateLimit.findOneAndUpdate(
    { _id: id },
    [
      {
        $set: {
          hits: { $cond: [isActive, { $add: ['$hits', 1] }, 1] },
          expiresAt: { $cond: [isActive, '$expiresAt', new Date(now.getTime() + windowMs)] },
        },
      },
    ],
    { upsert: true, returnDocument: 'after', updatePipeline: true, lean: true }
  );
};

export const countHit = async (id, windowMs) => {
  try {
    return await addHit(id, windowMs);
  } catch (error) {
    // Two first requests at the same moment. The document exists now.
    if (isDuplicateKeyError(error)) return addHit(id, windowMs);
    throw error;
  }
};

export const removeHit = (id) =>
  RateLimit.updateOne({ _id: id, hits: { $gt: 0 } }, { $inc: { hits: -1 } });

export const resetHits = (id) => RateLimit.deleteOne({ _id: id });
