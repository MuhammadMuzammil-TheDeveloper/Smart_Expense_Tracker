import { api, createUser, PASSWORD, useTestDatabase } from '../helpers.js';

useTestDatabase();

const statusesOf = async (count, send) => {
  const statuses = [];
  for (let i = 0; i < count; i += 1) statuses.push((await send()).status);
  return statuses;
};

test('normal use for 15 minutes is not blocked', async () => {
  const user = await createUser();
  // The overview page alone sends about 7 requests, so 100 page views are 700 requests.
  const statuses = await statusesOf(700, () => user.get('/health'));
  expect(new Set(statuses)).toEqual(new Set([200]));
});

test('password guessing is blocked after 20 wrong attempts', async () => {
  const { email } = await createUser();
  const statuses = await statusesOf(21, () =>
    api().post('/auth/login', { email, password: 'wrong' })
  );
  expect(statuses.slice(0, 20).every((status) => status === 401)).toBe(true);
  expect(statuses[20]).toBe(429);
  expect((await api().post('/auth/login', { email, password: PASSWORD })).status).toBe(429);
});

test('reset emails are limited to 5', async () => {
  const statuses = await statusesOf(6, () =>
    api().post('/auth/forgot-password', { email: 'nobody@example.com' })
  );
  expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
});
