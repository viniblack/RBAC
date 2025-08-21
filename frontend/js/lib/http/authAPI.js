import { apiRequest } from "./apiClient.js";

export async function login(auth) {
  return await apiRequest("/login", "POST", auth);
}