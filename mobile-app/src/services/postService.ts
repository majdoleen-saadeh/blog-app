import { api } from "./api";

export const postService = {
  getAllPosts: async (params?: {
    category?: string;
    q?: string;
    page?: number;
  }) => {
    const response = await api.get("/posts", { params });
    return response.data;
  },

  getPostById: async (id: number) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  createPost: async (postData: {
    title: string;
    content: string;
    category?: string;
    image?: string;
  }) => {
    const response = await api.post("/posts", postData);
    return response.data;
  },

  updatePost: async (
    id: number,
    postData: { title?: string; content?: string },
  ) => {
    const response = await api.post(`/posts/${id}`, postData);
    return response.data;
  },

  deletePost: async (id: number) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },

  getComments: async (postId: number) => {
    const response = await api.get(`/posts/${postId}/comments`);
    return response.data;
  },

  addComment: async (postId: number, body: string) => {
    const formData = new FormData();
    formData.append("body", body);
    const response = await api.post(`/posts/${postId}/comments`, formData, {
      headers: {
        Accept: "application/json",
      },
    });
    return response.data;
  },

  deleteComment: async (commentId: number) => {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
  },
  getVotes: async (postId: number) => {
    const response = await api.get(`/posts/${postId}/votes`);
    return response.data;
  },

  toggleVote: async (postId: number) => {
    const response = await api.post(`/posts/${postId}/votes/toggle`);
    return response.data;
  },

  toggleSave: async (postId: number) => {
    const response = await api.post(`/posts/${postId}/save/toggle`);
    return response.data;
  },

  getSavedPosts: async () => {
    const response = await api.get("/me/saved-posts");
    return response.data;
  },
};
