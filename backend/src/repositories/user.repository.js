import { User } from '../models/user.model.js';
import { escapeRegex } from '../utils/regex.js';

export const createUser = (userData) => User.create(userData);

export const findById = (id) => User.findById(id);

export const findByEmailWithPassword = (email) => User.findOne({ email }).select('+passwordHash');

export const saveResetToken = (email, { resetTokenHash, resetTokenExpiresAt }) =>
  User.findOneAndUpdate(
    { email },
    { resetTokenHash, resetTokenExpiresAt },
    { returnDocument: 'after' }
  );

// One atomic update, so a reset link can never be used twice.
export const resetPassword = (resetTokenHash, passwordHash) =>
  User.findOneAndUpdate(
    { resetTokenHash, resetTokenExpiresAt: { $gt: new Date() } },
    {
      $set: { passwordHash },
      $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 },
      $inc: { tokenVersion: 1 },
    },
    { returnDocument: 'after' }
  );

export const updateProfile = (id, changes) =>
  User.findByIdAndUpdate(id, { $set: changes }, { returnDocument: 'after', runValidators: true });

// Works only while tokenVersion is unchanged. An unused reset link stops working as well.
export const changePassword = (id, tokenVersion, passwordHash) =>
  User.findOneAndUpdate(
    { _id: id, tokenVersion },
    {
      $set: { passwordHash },
      $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 },
      $inc: { tokenVersion: 1 },
    },
    { returnDocument: 'after' }
  );

export const invalidateTokens = (id) => User.updateOne({ _id: id }, { $inc: { tokenVersion: 1 } });

export const updateRole = (email, role) =>
  User.findOneAndUpdate({ email }, { role }, { returnDocument: 'after', runValidators: true });

const buildQuery = ({ search, role, status }) => {
  const query = {};
  if (role) query.role = role;
  // Accounts created before blocking existed have no "isBlocked" field.
  if (status) query.isBlocked = status === 'blocked' ? true : { $ne: true };
  if (search) {
    const pattern = { $regex: escapeRegex(search), $options: 'i' };
    query.$or = [{ name: pattern }, { email: pattern }];
  }
  return query;
};

// Newest accounts first.
export const findPage = (filter, { page, limit }) =>
  User.find(buildQuery(filter))
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

export const countMatching = (filter) => User.countDocuments(buildQuery(filter));

// Blocking also ends the sessions of the user.
export const updateAccess = (id, changes) =>
  User.findByIdAndUpdate(
    id,
    { $set: changes, ...(changes.isBlocked && { $inc: { tokenVersion: 1 } }) },
    { returnDocument: 'after', runValidators: true }
  );

// Returns one entry per month: { _id: '2026-12', count: 4 }
export const countSignupsByMonth = (since) =>
  User.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
  ]);
