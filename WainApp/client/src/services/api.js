import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:3003" });

// send the saved token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// the message sent by the server, or a default one
export const errorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export default api;
