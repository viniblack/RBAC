import { apiRequest } from "./apiClient.js";

export async function fetchAllRoles() {
  const res = await apiRequest(`/roles`);
  return res;
}