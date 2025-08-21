import { apiRequest } from "./apiClient.js";

export async function fetchAllUsers(page = 1, limit = 5) {
  const res = await apiRequest(`/users?page=${page}&limit=${limit}`);
  return res;
}

export async function fetchSearchUsers(search, page, limit, orderBy, direction, roleId) {
  const res = await apiRequest(`/users?page=${page}&limit=${limit}&search=${search}&orderBy=${orderBy}&direction=${direction}&roleId=${roleId}`);
  return res;
}

export async function createUser(user) {
  return await apiRequest("/users", "POST", user);
}

export async function updateUser(id, user) {
  return await apiRequest(`/users/${id}`, "PUT", user);
}

export async function updateRole(id, role) {
  return await apiRequest(`/users/${id}/role`, "PATCH", role);
}

export async function deleteUser(id) {
  return await apiRequest(`/users/${id}`, "DELETE");
}

export async function restoreUser(id) {
  return await apiRequest(`/users/${id}/restore`, "PATCH");
}