import axios from 'axios';
import { API_BASE } from './endpoints.js';

/** Axios instance for json-server (Vite proxies /topic10 to http://localhost:5174). */
export const http = axios.create({
  baseURL: API_BASE,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json' },
  // diets_like=vegan&diets_like=vegetarian instead of diets_like[]=... (json-server format)
  paramsSerializer: { indexes: null },
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : 0;
    const wrapped = new Error(status ? 'Server responded with ' + status : 'Network error');
    wrapped.status = status;
    return Promise.reject(wrapped);
  },
);
