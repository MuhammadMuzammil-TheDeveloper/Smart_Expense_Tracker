import app from './src/app.js';
import { connectDatabase, disconnectDatabase } from './src/config/database.js';
import { env } from './src/config/env.js';
import { ensureDefaultCategories } from './src/services/category.service.js';

// Entry point: prepare the database first, then start accepting requests.
const startServer = async () => {
  try {
    await connectDatabase();
    await ensureDefaultCategories();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  const server = app.listen(env.port, (error) => {
    if (error) {
      const reason =
        error.code === 'EADDRINUSE'
          ? `Port ${env.port} is already in use. Stop the other program or change PORT in backend/.env.`
          : error.message;
      console.error(`Server could not start: ${reason}`);
      process.exit(1);
    }

    console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  // Finish open requests and close the database before exiting (Ctrl+C or hosting platform stop).
  const shutdown = () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer();
