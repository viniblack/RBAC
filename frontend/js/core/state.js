import { CONFIG, SORT_DIRECTIONS } from './constants.js';

// Estado global da aplicação
const state = {
  filteredUsers: [],
  allUsers: [],
  currentPage: 1,
  totalPages: 1,
  perPage: CONFIG.PAGINATION.DEFAULT_PER_PAGE,
  orderBy: "id",
  direction: SORT_DIRECTIONS.ASC,
  isEditMode: false,
  currentUserId: null
};

// Funções para gerenciar o estado
export function resetState() {
  state.filteredUsers = [];
  state.allUsers = [];
  state.currentPage = 1;
  state.totalPages = 1;
  state.perPage = CONFIG.PAGINATION.DEFAULT_PER_PAGE;
  state.orderBy = "id";
  state.direction = SORT_DIRECTIONS.ASC;
  state.isEditMode = false;
  state.currentUserId = null;
}

// Getters
export function getUsers() {
  return state.filteredUsers;
}

export function getAllUsers() {
  return state.allUsers;
}

export function getPagination() {
  return {
    currentPage: state.currentPage,
    totalPages: state.totalPages,
    perPage: state.perPage
  };
}

export function getSorting() {
  return {
    orderBy: state.orderBy,
    direction: state.direction
  };
}

export function getEditInfo() {
  return {
    isEditMode: state.isEditMode,
    currentUserId: state.currentUserId
  };
}

// Setters
export function setUsers(users) {
  state.filteredUsers = [...users];
}

export function setAllUsers(users) {
  state.allUsers = [...users];
}

export function setPagination(pagination) {
  state.currentPage = pagination.currentPage;
  state.totalPages = pagination.totalPages;
  if (pagination.perPage) {
    state.perPage = pagination.perPage;
  }
}

export function setSorting(orderBy, direction) {
  state.orderBy = orderBy;
  state.direction = direction;
}

export function toggleSortDirection() {
  state.direction = state.direction === SORT_DIRECTIONS.ASC
    ? SORT_DIRECTIONS.DESC
    : SORT_DIRECTIONS.ASC;
}

export function setEditMode(isEdit, userId = null) {
  state.isEditMode = isEdit;
  state.currentUserId = userId;
}

export function findUserById(id) {
  return state.allUsers.find(user => user.id === id);
}

// Função para acessar o estado completo (usar com cuidado)
export function getState() {
  return { ...state };
}