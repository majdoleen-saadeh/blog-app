import { api } from "./api";

export const userService = {
  getMe: async () => {
    const response = await api.get("/me");
    return response.data;
  },

  updateMe: async (data: { display_name?: string; bio?: string }) => {
    const formData = new FormData();
    if (data.display_name !== undefined) {
      formData.append("display_name", data.display_name);
    }
    if (data.bio !== undefined) {
      formData.append("bio", data.bio);
    }

    const response = await api.post("/me", formData, {
      headers: {
        Accept: "application/json",
      },
    });
    return response.data;
  },

  uploadAvatar: async (imageUri: string) => {
    const formData = new FormData();

    const filename = imageUri.split("/").pop() || "avatar.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image/jpeg`;

    formData.append("avatar", {
      uri: imageUri,
      name: filename,
      type,
    } as any);

    const response = await api.post("/me/avatar", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  changePassword: async (data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => {
    const response = await api.post("/me/password", data);
    return response.data;
  },

  getMyPosts: async () => {
    const response = await api.get("/me/posts");
    return response.data;
  },

  getDashboard: async () => {
    const response = await api.get("/dashboard");
    return response.data;
  },

  getAllUsers: async () => {
    const response = await api.get("/users");
    return response.data;
  },

  getUserById: async (id: number) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  getUserPosts: async (id: number) => {
    const response = await api.get(`/users/${id}/posts`);
    return response.data;
  },
};
