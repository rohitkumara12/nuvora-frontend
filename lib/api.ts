import axios from "axios";

/**
 * Axios untuk dipakai di Client Component.
 * baseURL "/api" diteruskan ke backend lewat rewrites di next.config.ts.
 */
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export function getErrorMessage(error: unknown, fallback = "Terjadi kesalahan") {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}
