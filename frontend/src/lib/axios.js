import axios from "axios";

// All API traffic goes through the gateway.
// VITE_API_URL is set in frontend/.env; falls back to gateway port 8080 in dev.
const baseURL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === "development"
    ? "http://localhost:8080/api"
    : "/api");

export const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});
