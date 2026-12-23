import { User } from '../models/user.model.js';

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

export const invalidateTokens = (id) => User.updateOne({ _id: id }, { $inc: { tokenVersion: 1 } });

export const updateRole = (email, role) =>
  User.findOneAndUpdate({ email }, { role }, { returnDocument: 'after', runValidators: true });
