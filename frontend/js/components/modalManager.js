import { CONFIG } from '../core/constants.js';
import { setEditMode, getEditInfo } from '../core/state.js';
import { clearErrors, setupRealtimeValidation, validateForm } from '../utils/validation.js';

// Elementos do modal
const modalElements = {
  backdrop: document.querySelector("#modalBackdrop"),
  title: document.querySelector("#modalTitle"),
  form: document.querySelector("#userForm"),
  saveBtn: document.querySelector("#saveBtn"),
  closeBtn: document.querySelector("#closeModalBtn"),
  fields: {
    firstName: document.querySelector("#firstName"),
    lastName: document.querySelector("#lastName"),
    userEmail: document.querySelector("#userEmail"),
    userPhone: document.querySelector("#userPhone"),
    userAccess: document.querySelector("#userAccess")
  }
};

let onSubmitCallback = null;

export function initModal(onSubmit) {
  onSubmitCallback = onSubmit;
  setupEventListeners();
  setupRealtimeValidation();
}

function setupEventListeners() {
  // Close modal events
  if (modalElements.closeBtn) {
    modalElements.closeBtn.addEventListener("click", closeModal);
  }

  // Close on backdrop click
  if (modalElements.backdrop) {
    modalElements.backdrop.addEventListener("click", (e) => {
      if (e.target === modalElements.backdrop) closeModal();
    });
  }

  // Close with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isModalOpen()) {
      closeModal();
    }
  });

  // Form submission
  if (modalElements.form) {
    modalElements.form.addEventListener("submit", handleSubmit);
  }
}

export function openModal(editMode = false, userData = null) {
  setEditMode(editMode, userData?.id || null);

  updateModalTitle(editMode);
  updateSaveButton(editMode);
  populateForm(editMode, userData);

  clearErrors();

  modalElements.backdrop?.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Focus first field after modal animation
  setTimeout(() => modalElements.fields.firstName?.focus(), CONFIG.UI.MODAL_FOCUS_DELAY);
}

export function closeModal() {
  modalElements.backdrop?.classList.add("hidden");
  document.body.style.overflow = "auto";
  modalElements.form?.reset();
  clearErrors();
  setEditMode(false, null);
}

function isModalOpen() {
  return modalElements.backdrop && !modalElements.backdrop.classList.contains("hidden");
}

function updateModalTitle(editMode) {
  if (modalElements.title) {
    modalElements.title.textContent = editMode ? "Editar usuário" : "Adicionar novo usuário";
  }
}

function updateSaveButton(editMode) {
  if (modalElements.saveBtn) {
    modalElements.saveBtn.textContent = editMode ? "Atualizar" : "Salvar";
  }
}

function populateForm(editMode, userData) {
  if (editMode && userData) {
    const parts = userData.name.trim().split(" ");
    const userFirstName = parts[0];
    const userLastName = parts.slice(1).join(" ") || parts[0]; // Handle single name

    modalElements.fields.firstName.value = userFirstName || "";
    modalElements.fields.lastName.value = userLastName || "";
    modalElements.fields.userEmail.value = userData.email || "";
    modalElements.fields.userPhone.value = userData.phone || "";
    modalElements.fields.userAccess.value = userData.role_id || "";
  } else {
    modalElements.form?.reset();
  }
}

export function getFormData() {
  return {
    firstName: modalElements.fields.firstName?.value || "",
    lastName: modalElements.fields.lastName?.value || "",
    userEmail: modalElements.fields.userEmail?.value || "",
    userPhone: modalElements.fields.userPhone?.value || "",
    userAccess: modalElements.fields.userAccess?.value || ""
  };
}

export function setSubmitState(isSubmitting) {
  const { isEditMode } = getEditInfo();

  if (modalElements.saveBtn) {
    modalElements.saveBtn.disabled = isSubmitting;
    modalElements.saveBtn.textContent = isSubmitting
      ? (isEditMode ? "Atualizando..." : "Salvando...")
      : (isEditMode ? "Atualizar" : "Salvar");
  }
}

async function handleSubmit(e) {
  e.preventDefault();

  const formData = getFormData();

  if (!validateForm(formData)) {
    return;
  }

  if (onSubmitCallback) {
    await onSubmitCallback(formData);
  }
}