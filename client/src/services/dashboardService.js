import api from "./api";

export const getSummary = async () => {
  const response = await api.get("/dashboard/summary");
  return response.data.data;
};

export const getAnalytics = async () => {
  const response = await api.get("/dashboard/analytics");
  return response.data.data;
};