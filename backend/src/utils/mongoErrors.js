import mongoose from 'mongoose';

const DUPLICATE_KEY_CODE = 11000;

// True when a write was refused because a unique index already holds the same value.
export const isDuplicateKeyError = (error) => error.code === DUPLICATE_KEY_CODE;

// The database could not be reached, or the connection broke during the request.
export const isConnectionError = (error) =>
  error instanceof mongoose.Error.MongooseServerSelectionError ||
  error instanceof mongoose.mongo.MongoServerSelectionError ||
  error instanceof mongoose.mongo.MongoNetworkError;
