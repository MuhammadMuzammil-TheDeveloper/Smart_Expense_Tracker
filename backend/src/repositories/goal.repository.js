import { Goal } from '../models/goal.model.js';

export const findByUser = (userId) => Goal.find({ userId }).sort({ targetDate: 1, _id: 1 });

export const findOwnedById = (id, userId) => Goal.findOne({ _id: id, userId });

export const createGoal = (goalData) => Goal.create(goalData);

export const updateOwned = (id, userId, changes) =>
  Goal.findOneAndUpdate({ _id: id, userId }, changes, {
    returnDocument: 'after',
    runValidators: true,
  });

// Added inside the database, so two deposits at the same moment both count.
// Returns null when the goal does not exist or would exceed "maxAmount".
export const addSavings = (id, userId, amount, maxAmount) =>
  Goal.findOneAndUpdate(
    { _id: id, userId, savedAmount: { $lte: maxAmount - amount } },
    [{ $set: { savedAmount: { $round: [{ $add: ['$savedAmount', amount] }, 2] } } }],
    { returnDocument: 'after', updatePipeline: true }
  );

export const deleteOwned = (id, userId) => Goal.deleteOne({ _id: id, userId });

export const countAll = () => Goal.estimatedDocumentCount();
