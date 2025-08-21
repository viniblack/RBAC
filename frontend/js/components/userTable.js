import { getAccessTagStyle, showToast } from '../components/components.js';
import { getUsers, findUserById } from '../core/state.js';
import { deleteUser } from "../lib/http/userAPI.js";

let onUserEditCallback = null;
let onUserStatusChangeCallback = null;

const dialog = document.getElementById("dialog");
const modalUserName = document.getElementById("modalUserName");
const confirmBtn = document.getElementById("confirmBtn");
const cancelBtn = document.getElementById("cancelBtn");

let pendingToggle = null;
let pendingUser = null;

export function initUserTable(onUserEdit, onUserStatusChange) {
  onUserEditCallback = onUserEdit;
  onUserStatusChangeCallback = onUserStatusChange;
}

export function renderUserTable() {
  const tbody = document.querySelector("#userTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";
  const users = getUsers();

  if (users.length === 0) {
    renderEmptyState(tbody);
    return;
  }

  users.forEach((user) => {
    const row = createUserRow(user);
    tbody.appendChild(row);
  });

  attachEventListeners();
}

function createUserRow(user) {
  const row = document.createElement("tr");
  row.className = "hover:bg-gray-50";

  row.innerHTML = `
    <td class="px-6 py-4 text-sm text-gray-900">${user.id}</td>
    <td class="px-6 py-4 text-sm font-medium text-gray-900">${user.name}</td>
    <td class="px-6 py-4 text-sm text-gray-500">${user.email}</td>
    <td class="px-6 py-4 text-sm text-gray-500">${user.phone}</td>
    <td class="px-6 py-4">
      <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getAccessTagStyle(user.role_name)}">
        ${user.role_name}
      </span>
    </td>
    <td class="px-6 py-4">
      ${createStatusToggle(user)}
    </td>
    <td class="px-6 py-4">
      ${createActionButtons(user)}
    </td>
  `;

  return row;
}

function createStatusToggle(user) {
  return `
    <label class="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        class="sr-only peer status-toggle"
        data-user-id="${user.id}"
        ${user.status ? "checked" : ""}
      >
      <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full 
        peer-checked:after:translate-x-full peer-checked:after:border-white 
        after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
        after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all 
        peer-checked:bg-green-600">
      </div>
    </label>
  `;
}

function createActionButtons(user) {
  return `
    <div class="flex justify-start space-x-2">
      <button class="edit-btn text-green-600 hover:text-green-800 transition-colors" data-user-id="${user.id}">
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
      </button>
      <button class="delete-btn text-red-600 hover:text-red-800 transition-colors hidden" data-user-id="${user.id}">
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>
      </button>
    </div>
  `;
}

function renderEmptyState(tbody) {
  const row = document.createElement("tr");
  row.innerHTML = `<td colspan="7" class="text-center text-gray-500 py-8">Nenhum usuário encontrado</td>`;
  tbody.appendChild(row);
}

function attachEventListeners() {
  // Status toggles
  document.querySelectorAll(".status-toggle").forEach((toggle) => {
    toggle.addEventListener("change", handleStatusToggle);
  });

  // Edit buttons
  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", handleEditClick);
  });
}

function openModal(user, toggle) {
  pendingToggle = toggle;
  pendingUser = user;
  modalUserName.textContent = user.name;
  dialog.classList.remove("hidden");
  dialog.classList.add("flex");
}

function closeModal() {
  dialog.classList.remove("flex");
  dialog.classList.add("hidden");
  pendingToggle = null;
  pendingUser = null;
}

async function handleStatusToggle(event) {
  const userId = parseInt(event.target.dataset.userId);
  const user = findUserById(userId);
  const previousState = !event.target.checked;

  if (!user) return;

  openModal(user, event.target);

  cancelBtn.onclick = () => {
    pendingToggle.checked = previousState;
    closeModal();
  };

  confirmBtn.onclick = async () => {
    try {
      const res = await deleteUser(userId);
      showToast(res.message, "success");
      if (onUserStatusChangeCallback) {
        onUserStatusChangeCallback();
      }
    } catch (error) {
      console.error("Erro ao alterar status do usuário", error);
      showToast(error.message, "error");
      pendingToggle.checked = previousState;
    } finally {
      closeModal();
    }
  };
}

function handleEditClick(event) {
  const userId = parseInt(event.target.closest('.edit-btn').dataset.userId);
  const user = findUserById(userId);

  if (user && onUserEditCallback) {
    onUserEditCallback(user);
  }
}
