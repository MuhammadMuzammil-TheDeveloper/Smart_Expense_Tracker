import mongoose from 'mongoose';

// Repositories are the only layer that talks to MongoDB/Mongoose.
export const isDatabaseConnected = () =>
  mongoose.connection.readyState === mongoose.ConnectionStates.connected;
