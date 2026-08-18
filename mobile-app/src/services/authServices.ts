import { api } from "./api";
import * as Device from "expo-device";

const getDeviceName = () => {
  return Device.deviceName || "Mobile Device";
};

export const authService = {
  register: async (userData: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => {
    const response = await api.post("/auth/register", {
      ...userData,
      device_name: getDeviceName(),
    });
    return response.data;
  },

  login: async (credentials: { email: string; password: string }) => {
    console.log("Logging in with credentials:", credentials);
    const response = await api.post("/auth/login", {
      ...credentials,
      device_name: getDeviceName(),
    });
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  resetPassword: async (data: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }) => {
    const response = await api.post("/auth/reset-password", data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },
};
