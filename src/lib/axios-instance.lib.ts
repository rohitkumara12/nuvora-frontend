import axios from 'axios';

/**
 * Axios untuk komponen homepage (Client Component).
 * Default "/api" diteruskan ke backend lewat rewrites di next.config.ts (satu origin,
 * jadi cookie login ikut terkirim tanpa masalah CORS). Bisa di-override dengan
 * NEXT_PUBLIC_API_BASE_URL bila backend diakses langsung.
 */
export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api',
  withCredentials: true,
});
