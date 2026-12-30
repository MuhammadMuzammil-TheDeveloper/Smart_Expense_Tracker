import { prepareDatabase, waitForConnection } from '../config/database.js';

// For hosts that start the app only when a request arrives, such as Vercel. There server.js does
// not run, so the first request opens the database connection and the next ones share it.
export const connectOnDemand = async (req, res, next) => {
  try {
    await prepareDatabase();
    await waitForConnection();
  } catch (error) {
    // Not passed on: the health check and requireDatabase answer without a database themselves.
    console.error(error.message);
  }
  next();
};
