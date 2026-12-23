// Runs before every test file. Values set here win over backend/.env, so the tests can never
// reach the real database or send a real email.
const server = process.env.TEST_MONGODB_SERVER || 'mongodb://127.0.0.1:27017';

Object.assign(process.env, {
  NODE_ENV: 'test',
  PORT: '5999',
  // Test files run at the same time, so each worker gets a database of its own.
  MONGODB_URI: `${server}/expense_tracker_test_${process.env.JEST_WORKER_ID}`,
  CLIENT_URL: 'http://localhost:5173',
  JWT_SECRET: 'only-for-tests-only-for-tests-only-for-tests',
  JWT_EXPIRES_IN: '1d',
  SMTP_HOST: '',
  SMTP_USER: '',
  SMTP_PASS: '',
  EMAIL_FROM: '',
});
