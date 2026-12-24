import mongoose from 'mongoose';
import { Transaction } from '../models/transaction.model.js';
import { escapeRegex } from '../utils/regex.js';

const CATEGORY_FIELDS = 'name type icon';

const SORT_ORDERS = {
  newest: { date: -1, createdAt: -1, _id: -1 },
  oldest: { date: 1, createdAt: 1, _id: 1 },
  highest: { amount: -1, date: -1, _id: -1 },
  lowest: { amount: 1, date: -1, _id: -1 },
};

// Leaves out the limits that were not given, and the whole condition when neither was.
const range = (min, max) => {
  if (min === undefined && max === undefined) return undefined;
  return { ...(min !== undefined && { $gte: min }), ...(max !== undefined && { $lte: max }) };
};

// Aggregations do not convert strings to ObjectIds as queries do, so it happens here for both.
const toObjectId = (id) => new mongoose.Types.ObjectId(id);

const buildQuery = (userId, filter) => {
  const { type, categoryId, paymentMethod, from, to, minAmount, maxAmount, search } = filter;

  const conditions = {
    type,
    categoryId: categoryId && toObjectId(categoryId),
    paymentMethod,
    date: range(from, to),
    amount: range(minAmount, maxAmount),
    $or: search && [
      { note: { $regex: escapeRegex(search.text), $options: 'i' } },
      { categoryId: { $in: search.categoryIds.map(toObjectId) } },
    ],
  };

  const given = Object.entries(conditions).filter(([, value]) => value !== undefined);
  return { ...Object.fromEntries(given), userId: toObjectId(userId) };
};

export const findPage = (userId, filter, { sort, page, limit }) =>
  Transaction.find(buildQuery(userId, filter))
    .sort(SORT_ORDERS[sort])
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('categoryId', CATEGORY_FIELDS);

// Everything that matches, oldest first. "lean" skips building full documents, for long lists.
export const findAll = (userId, filter) =>
  Transaction.find(buildQuery(userId, filter))
    .sort(SORT_ORDERS.oldest)
    .populate('categoryId', CATEGORY_FIELDS)
    .lean();

// Returns one entry per type: { _id: 'expense', total: 1250.5, count: 3 }
export const sumByType = (userId, filter) =>
  Transaction.aggregate([
    { $match: buildQuery(userId, filter) },
    { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);

// Returns one entry per month and type: { _id: { month: '2026-12', type: 'expense' }, total: 1250.5 }
export const sumByMonth = (userId, { from, to }) =>
  Transaction.aggregate([
    { $match: buildQuery(userId, { from, to }) },
    {
      $group: {
        _id: { month: { $dateToString: { format: '%Y-%m', date: '$date' } }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
  ]);

// Returns one entry per category: { _id: categoryId, total: 1250.5, count: 3 }
export const sumByCategory = (userId, { type, from, to }) =>
  Transaction.aggregate([
    { $match: buildQuery(userId, { type, from, to }) },
    { $group: { _id: '$categoryId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);

export const sumExpensesByCategory = (userId, range) =>
  sumByCategory(userId, { ...range, type: 'expense' });

export const findOwnedById = (id, userId) =>
  Transaction.findOne({ _id: id, userId }).populate('categoryId', CATEGORY_FIELDS);

export const createTransaction = async (transactionData) => {
  const transaction = await Transaction.create(transactionData);
  return transaction.populate('categoryId', CATEGORY_FIELDS);
};

export const updateOwned = (id, userId, changes) =>
  Transaction.findOneAndUpdate({ _id: id, userId }, changes, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('categoryId', CATEGORY_FIELDS);

export const deleteOwned = (id, userId) => Transaction.deleteOne({ _id: id, userId });

export const countByCategory = (userId, categoryId) =>
  Transaction.countDocuments({ userId, categoryId });

// The functions below count the records of all users, for admins.

const countBy = (field, ids) =>
  Transaction.aggregate([
    { $match: { [field]: { $in: ids } } },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);

// Both return one entry per id that has transactions: { _id, count: 3 }
export const countByUsers = (userIds) => countBy('userId', userIds);
export const countByCategories = (categoryIds) => countBy('categoryId', categoryIds);

export const countAll = () => Transaction.estimatedDocumentCount();

// Users who recorded something after "since"
export const countActiveUsers = async (since) =>
  (await Transaction.distinct('userId', { createdAt: { $gte: since } })).length;
