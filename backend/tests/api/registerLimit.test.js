import { api, PASSWORD, useTestDatabase } from '../helpers.js';

// In a file of its own, because the limits are counted per file.
useTestDatabase();

test('mass registration is blocked after 50 accounts', async () => {
  const register = (index) =>
    api().post('/auth/register', {
      name: 'Robot',
      email: `robot${index}@example.com`,
      password: PASSWORD,
    });
  // In groups of 10, because the login limit also counts requests that are still running.
  for (let start = 0; start < 50; start += 10) {
    const group = Array.from({ length: 10 }, (_, index) => register(start + index));
    const statuses = (await Promise.all(group)).map(({ status }) => status);
    expect(new Set(statuses)).toEqual(new Set([201]));
  }
  expect((await register(50)).status).toBe(429);
});
