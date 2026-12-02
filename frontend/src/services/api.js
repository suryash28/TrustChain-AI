
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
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

export const getDecisionEvidence = async (decisionId) => {
  const response = await api.get(
    `/decisions/${decisionId}/evidence`
  );
  return response.data;
};

// Upload customer evidence (image or PDF)
export const uploadDecisionEvidence = async (
  decisionId,
  file,
  evidenceRole,
  description = ""
) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("evidence_role", evidenceRole);
  formData.append("description", description);

  const response = await api.post(
    `/decisions/${decisionId}/evidence`,
    formData
  );

  return response.data;
};

// Re-evaluate an existing refund decision
export const reEvaluateDecision = async (decisionId) => {
  const response = await api.post(
    `/decisions/${decisionId}/re-evaluate`
  );
  return response.data;
};

export const getAuditDecisions = async () => {
  const response = await api.get("/audit/decisions");
  return response.data;
};

export const getDecisionAudit = async (decisionId) => {
  const response = await api.get(`/audit/${decisionId}`);
  return response.data;
};

export const submitFeedback = async (data) => {
  const response = await api.post("/feedback/", data);
  return response.data;
};

export const getFeedback = async (decisionId) => {
  const response = await api.get(`/feedback/${decisionId}`);
  return response.data;
};

export const getFeedbackAnalytics = async () => {
  const response = await api.get("/feedback/analytics/summary");
  return response.data;
};

export default api;
