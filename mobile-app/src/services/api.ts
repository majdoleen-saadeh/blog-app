import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
console.log("API_BASE_URL:", API_BASE_URL);
if (!API_BASE_URL) {
  console.warn("EXPO_PUBLIC_API_URL ");
}

export const api = axios.create({
  //baseURL: "http://192.168.100.191/blogapp/backend-ci4/api/v1",
  // baseURL: "http://192.168.1.104/blogapp/backend-ci4/public/index.php/api/v1",
  //baseURL: "http://192.168.1.104:8080/api/v1",
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync("user_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error fetching token from SecureStore", error);
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    console.log("** Request:", {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      headers: config.headers,
      data: config.data,
      params: config.params,
      timestamp: new Date().toISOString(),
    });

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      await SecureStore.deleteItemAsync("user_token");
    }
    return Promise.reject(error);
  },
);
