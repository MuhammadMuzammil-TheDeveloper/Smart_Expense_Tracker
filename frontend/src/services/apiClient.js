import axios from 'axios';
import { tokenStorage } from './tokenStorage.js';

// The single Axios instance used by every feature.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // Free hosting puts the backend to sleep, and waking it up can take almost a minute.
  timeout: 60000,
});

// Send the login token, when there is one, with every request.
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// AuthProvider registers what should happen when the API no longer accepts the login token.
let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

// When a file was requested, an error answer arrives as a file too, with the usual JSON inside.
const readErrorBody = async (body) => {
  if (!(body instanceof Blob)) return body;
  try {
    return JSON.parse(await body.text());
  } catch {
    return null;
  }
};

// Successful calls return the API body: { success, message, data }, or a Blob for files.
// Failed calls reject with one simple shape: { status, message, errors }.
// "status" is null when no response arrived (backend offline, or blocked by CORS).
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    // Ignore late answers that belong to a token which has already been replaced.
    const token = tokenStorage.get();
    const isCurrentToken =
      token && error.config?.headers?.Authorization === `Bearer ${token}`;
    if (error.response?.status === 401 && isCurrentToken) {
      onSessionExpired();
    }

    const body = await readErrorBody(error.response?.data);
    return Promise.reject({
      status: error.response?.status ?? null,
      message: body?.message ?? 'Could not reach the server',
      errors: body?.errors ?? [],
    });
  }
);
