import mongoose from 'mongoose';

export const ROLES = Object.freeze({ USER: 'USER', ADMIN: 'ADMIN' });

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },
    // Set by an admin. A blocked user cannot log in.
    isBlocked: { type: Boolean, default: false },

    // "select: false" keeps these out of query results unless they are asked for by name.
    passwordHash: { type: String, required: true, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpiresAt: { type: Date, select: false },

    // Copied into every JWT. Increasing it makes all tokens issued earlier invalid.
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
