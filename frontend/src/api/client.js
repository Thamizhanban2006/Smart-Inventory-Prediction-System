import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

api.interceptors.request.use((config) => {
  if (import.meta.env.DEV) {
    const url = `${config.baseURL || ""}${config.url || ""}`;
    console.log(`[API] ${config.method?.toUpperCase()} ${url}`);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      "Request failed";
    throw new Error(message);
  }
);

export const getProducts = async () => (await api.get("/products")).data;
export const createProduct = async (data) => (await api.post("/products", data)).data;
export const updateStock = async (id, stock) => (await api.put(`/products/${id}/stock`, { stock })).data;

export const getSales = async (productId) => (await api.get(`/sales/${productId}`)).data;
export const addSale = async (data) => (await api.post("/sales", data)).data;

export const predictDemand = async (productId) => (await api.post(`/predict/${productId}`)).data;
export const getAlerts = async () => (await api.get("/alerts")).data;

export default api;
