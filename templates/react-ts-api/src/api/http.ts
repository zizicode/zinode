import axios from 'axios';
import { env } from '../config/env';
import { useSession } from '../store/session';

export const http = axios.create({ baseURL: env.VITE_API_URL, timeout: 10_000 });

http.interceptors.request.use((config) => {
  const { token } = useSession.getState();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) useSession.getState().setToken(null);
  return Promise.reject(error);
});
