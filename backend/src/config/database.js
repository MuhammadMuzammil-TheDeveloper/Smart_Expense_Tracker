import dns from 'node:dns';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { ensureDefaultCategories } from '../services/category.service.js';
import { env } from './env.js';

// Turns driver errors into advice. The raw error is not shown because it can reveal connection details.
const getConnectionHint = (error) => {
  const details = `${error.code ?? ''} ${error.message}`;

  if (/bad auth|authentication failed/i.test(details)) {
    return 'The username or password in MONGODB_URI is wrong. URL-encode special characters in the password.';
  }

  if (/querySrv|ENOTFOUND|EAI_AGAIN/i.test(details)) {
    return 'The cluster address could not be found. Check the host in MONGODB_URI and your internet connection, or set DNS_SERVERS=8.8.8.8 in backend/.env.';
  }

  if (error.name === 'MongooseServerSelectionError') {
    return 'The database did not respond. Add your IP in Atlas under Network Access and check that the cluster is running.';
  }

  return 'Check the MONGODB_URI value in backend/.env.';
};

export const connectDatabase = async () => {
  // An Atlas address (mongodb+srv://) is looked up through DNS.
  if (env.dnsServers) dns.setServers(env.dnsServers);

  try {
    await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 10000 });
  } catch (error) {
    // The original error is left out on purpose, because it can contain connection details.
    // eslint-disable-next-line preserve-caught-error
    throw new Error(`MongoDB connection failed: ${getConnectionHint(error)}`);
  }

  console.log(`MongoDB connected (database: ${mongoose.connection.name})`);

  // Report later drops and recoveries. Mongoose reconnects by itself.
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));
};

let preparation;

// Connects once and adds the default categories, no matter how many requests ask for it.
export const prepareDatabase = () => {
  preparation ??= connectDatabase()
    .then(ensureDefaultCategories)
    .catch((error) => {
      // The next request may try again.
      preparation = undefined;
      throw error;
    });
  return preparation;
};

// After a pause of the host the connection can be away for a moment. Mongoose restores it.
export const waitForConnection = async () => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) return;
  await once(mongoose.connection, 'connected', { signal: AbortSignal.timeout(5000) });
};

export const disconnectDatabase = () => {
  // This disconnect is intended, so do not report it as a lost connection.
  mongoose.connection.removeAllListeners('disconnected');
  return mongoose.disconnect();
};
