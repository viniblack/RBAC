import { updateUser, createUser, fetchSearchUsers } from "./lib/http/userAPI.js";
import { fetchAllRoles } from "./lib/http/roleAPI.js";
import { CONFIG } from './core/constants.js';

// Imports dos módulos funcionais
import {
  setAllUsers,
  setUsers,
  setPagination,
  getPagination,
  getSorting,
  getEditInfo,
  findUserById
} from './core/state.js';

import { showToast, renderSkeleton } from './components/components.js';
import { initPagination, renderPagination } from './components/pagination.js';
import { initUserTable, renderUserTable } from './components/userTable.js';
import { initModal, openModal, closeModal, setSubmitState } from './components/modalManager.js';
import { initSorting } from './components/sorting.js';
import { initSearch, getSearchTerm } from './services/searchManager.js';
import { initAuth } from './services/authManager.js';

// Inicialização da aplicação
export async function initDashboard() {
  // Check authentication first
  if (!initAuth()) {
    return; // User not authenticated, will be redirected
  }

  // Initialize all modules
  initModal(handleFormSubmit);
  initUserTable(handleUserEdit, refreshUsers);
  initPagination(fetchAndRenderUsers, fetchAndRenderUsers);
  initSorting(() => fetchAndRenderUsers(getPagination().currentPage));
  initSearch(handleSearch);

  // Setup other event listeners
  setupEventListeners();

  // Populate roles filter
  await populateRoleFilter();

  // Load initial data
  await fetchAndRenderUsers();
}

// ----------------------------
// Setup Event Listeners
// ----------------------------
function setupEventListeners() {
  const addUserBtn = document.querySelector("#addUserBtn");
  if (addUserBtn) {
    addUserBtn.addEventListener("click", () => openModal());
  }

  const dropdownBtn = document.getElementById("dropdownBtn");
  const dropdownMenu = document.getElementById("dropdownMenu");

  dropdownBtn.addEventListener("click", () => {
    dropdownMenu.classList.toggle("scale-95");
    dropdownMenu.classList.toggle("opacity-0");
    dropdownMenu.classList.toggle("pointer-events-none");
    dropdownMenu.classList.toggle("scale-100");
    dropdownMenu.classList.toggle("opacity-100");
  });

  document.addEventListener("click", (e) => {
    if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
      dropdownMenu.classList.add("scale-95", "opacity-0", "pointer-events-none");
      dropdownMenu.classList.remove("scale-100", "opacity-100");
    }
  });

  // Botão de pesquisa do filtro de roles
  const searchRoleBtn = dropdownMenu.querySelector("button");
  searchRoleBtn.addEventListener("click", () => handleSearch());
}

// ----------------------------
// Populate Role Filter
// ----------------------------
async function populateRoleFilter() {
  try {
    const roles = await fetchAllRoles();
    const dropdownMenu = document.getElementById("dropdownMenu");

    // Remove checkboxes antigos
    const existingLabels = dropdownMenu.querySelectorAll("label");
    existingLabels.forEach(label => label.remove());

    // Insere novos checkboxes antes do divider
    const divider = dropdownMenu.querySelector(".border-t");

    roles.data.forEach(role => {
      const label = document.createElement("label");
      label.className = "flex items-center px-4 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 hover:text-gray-900";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "role[]";
      input.value = role.id;
      input.className = "h-4 w-4 text-indigo-600 border-gray-300 rounded";

      const span = document.createElement("span");
      span.className = "ml-2";
      span.textContent = role.role_name;

      label.appendChild(input);
      label.appendChild(span);

      dropdownMenu.insertBefore(label, divider);
    });
  } catch (error) {
    console.error("Erro ao carregar roles:", error);
  }
}

// ----------------------------
// Get Selected Roles
// ----------------------------
function getSelectedRoleIds() {
  const checkboxes = document.querySelectorAll('input[name="role[]"]:checked');
  return Array.from(checkboxes).map(cb => cb.value).join(',');
}

// ----------------------------
// Fetch & Render Users
// ----------------------------
export async function fetchAndRenderUsers(page = 1) {
  const searchTerm = getSearchTerm();
  const { perPage } = getPagination();
  const { orderBy, direction } = getSorting();
  const roleId = getSelectedRoleIds();

  renderSkeleton();

  try {
    const responseUser = await fetchSearchUsers(searchTerm, page, perPage, orderBy, direction, roleId);

    // Update state
    setAllUsers(responseUser.data);
    setUsers(responseUser.data);
    setPagination(responseUser.pagination);

    // Render components
    renderUserTable();
    renderPagination();
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    showErrorState();
  }
}

// ----------------------------
// Handle Search
// ----------------------------
async function handleSearch() {
  const searchTerm = getSearchTerm();
  const { perPage } = getPagination();
  const { orderBy, direction } = getSorting();
  const roleId = getSelectedRoleIds();

  try {
    const response = await fetchSearchUsers(searchTerm, 1, perPage, orderBy, direction, roleId);

    setUsers(response.data);
    setPagination(response.pagination);

    renderUserTable();
    renderPagination();
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    setUsers([]);
    renderUserTable();
    renderPagination();
  }
}

// ----------------------------
// User Edit & Form Submit
// ----------------------------
function handleUserEdit(user) {
  openModal(true, user);
}

async function handleFormSubmit(formData) {
  const { isEditMode, currentUserId } = getEditInfo();

  const userData = {
    name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
    email: formData.userEmail.trim(),
    phone: formData.userPhone.trim(),
    password: CONFIG.VALIDATION.DEFAULT_PASSWORD,
    role_id: formData.userAccess,
  };

  setSubmitState(true);

  try {
    let response;
    if (isEditMode) {
      response = await updateUser(currentUserId, userData);
      showToast(response.message, "success");
    } else {
      response = await createUser(userData);
      showToast(response.message, "success");
    }

    await refreshUsers();
    closeModal();
  } catch (error) {
    console.error("Erro ao salvar usuário:", error);
    showToast(error.message, "error");
  } finally {
    setSubmitState(false);
  }
}

// ----------------------------
// Refresh Users & Error State
// ----------------------------
async function refreshUsers() {
  await fetchAndRenderUsers(getPagination().currentPage);
}

function showErrorState() {
  const tbody = document.querySelector("#userTableBody");
  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-red-500 py-8">
          Erro ao carregar usuários. Tente novamente.
        </td>
      </tr>
    `;
  }
}

// ----------------------------
// Utility Functions
// ----------------------------
export function refreshData() {
  return refreshUsers();
}

export function getCurrentUser() {
  return findUserById;
}

export function openUserModal(userData = null) {
  openModal(!!userData, userData);
}

// Initialize dashboard when DOM is ready
document.addEventListener("DOMContentLoaded", async function () {
  await initDashboard();
});
