import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getHealth = async () => {
  const response = await axios.get("/health");
  return response.data;
};

export const getDecisions = async () => {
  const response = await api.get("/decisions/");
  return response.data;
};

export const createDecision = async (data) => {
  const response = await api.post("/decisions/", data);
  return response.data;
};

export const getDecisionById = async (id) => {
  const response = await api.get(`/decisions/${id}`);
  return response.data;
};

export default api;