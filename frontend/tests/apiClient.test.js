import { apiClient, setSessionExpiredHandler } from '../src/services/apiClient.js';
import { tokenStorage } from '../src/services/tokenStorage.js';

// Answers every request without a network.
const answer = (status, data) => {
  apiClient.defaults.adapter = async (config) => {
    const response = { status, data, config, headers: {} };
    if (status < 400) return response;
    throw Object.assign(new Error('failed'), { config, response });
  };
};

test('sends the login token and returns the body', async () => {
  tokenStorage.set('abc');
  let sent;
  apiClient.defaults.adapter = async (config) => {
    sent = config.headers.Authorization;
    return { status: 200, data: { data: 1 }, config, headers: {} };
  };
  expect(await apiClient.get('/goals')).toEqual({ data: 1 });
  expect(sent).toBe('Bearer abc');
});

test('turns an error answer into status, message and errors', async () => {
  const errors = [{ field: 'name', message: 'Enter a name' }];
  answer(400, { message: 'Wrong', errors });
  await expect(apiClient.get('/x')).rejects.toEqual({ status: 400, message: 'Wrong', errors });
});

test('reads the message of an error that arrives as a file', async () => {
  answer(400, new Blob([JSON.stringify({ message: 'Too many' })]));
  await expect(apiClient.get('/x')).rejects.toMatchObject({ message: 'Too many' });
});

test('explains when the server cannot be reached', async () => {
  apiClient.defaults.adapter = async () => {
    throw new Error('Network Error');
  };
  await expect(apiClient.get('/x')).rejects.toMatchObject({
    status: null,
    message: 'Could not reach the server',
  });
});

test('a 401 ends the session only when somebody is logged in', async () => {
  const onExpired = vi.fn();
  setSessionExpiredHandler(onExpired);
  answer(401, { message: 'Expired' });
  await expect(apiClient.get('/x')).rejects.toBeTruthy();
  expect(onExpired).not.toHaveBeenCalled();
  tokenStorage.set('abc');
  await expect(apiClient.get('/x')).rejects.toBeTruthy();
  expect(onExpired).toHaveBeenCalledOnce();
});
