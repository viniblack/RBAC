import { CONFIG } from '../core/constants.js';

// Estado interno do validador
let validationErrors = new Map();

// --- Funções genéricas ---
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const validateRequired = (value, fieldName) => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return { isValid: false, message: `${fieldName} é obrigatório` };
  }
  return { isValid: true, message: null };
};

export const validateStrongPassword = (password) => {
  const errors = [];
  if (password.length < 8) errors.push('deve ter pelo menos 8 caracteres');
  if (!/[A-Z]/.test(password)) errors.push('deve conter pelo menos uma letra maiúscula');
  if (!/[a-z]/.test(password)) errors.push('deve conter pelo menos uma letra minúscula');
  if (!/\d/.test(password)) errors.push('deve conter pelo menos um número');
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push('deve conter pelo menos um caractere especial');

  return {
    isValid: errors.length === 0,
    errors,
    message: errors.length > 0 ? `Senha ${errors.join(', ')}` : null
  };
};

export const validatePasswordConfirmation = (password, confirmPassword) => {
  if (password !== confirmPassword) {
    return { isValid: false, message: 'Senhas não conferem' };
  }
  return { isValid: true, message: null };
};

// --- Validação de login ---
export const validateLoginForm = ({ email, password }) => {
  const errors = [];

  if (!email || email.trim() === '') errors.push('Email é obrigatório');
  else if (!isValidEmail(email)) errors.push('Email deve ter um formato válido');

  if (!password || password.trim() === '') errors.push('Senha é obrigatória');
  else if (password.length < 6) errors.push('Senha deve ter pelo menos 6 caracteres');

  return {
    isValid: errors.length === 0,
    errors,
    message: errors.length > 0 ? errors.join(', ') : null
  };
};

// --- Validação de formulário genérico ---
export function clearErrors() {
  validationErrors.clear();
  clearUIErrors();
}

export function validateField(fieldName, value) {
  let isValid = true;

  switch (fieldName) {
    case 'firstName':
    case 'lastName':
      if (!value.trim()) {
        setError(fieldName, `${fieldName === 'firstName' ? 'Nome' : 'Sobrenome'} é obrigatório`);
        isValid = false;
      } else if (value.trim().length < CONFIG.VALIDATION.MIN_NAME_LENGTH) {
        setError(fieldName, `${fieldName === 'firstName' ? 'Nome' : 'Sobrenome'} deve ter pelo menos ${CONFIG.VALIDATION.MIN_NAME_LENGTH} caracteres`);
        isValid = false;
      }
      break;

    case 'userPhone':
      if (!value.trim()) {
        setError(fieldName, 'Telefone é obrigatório');
        isValid = false;
      } else if (value.trim().length < CONFIG.VALIDATION.MIN_PHONE_LENGTH) {
        setError(fieldName, `O telefone deve ter pelo menos ${CONFIG.VALIDATION.MIN_PHONE_LENGTH} caracteres`);
        isValid = false;
      }
      break;

    case 'userEmail':
      if (!value.trim()) {
        setError(fieldName, 'E-mail é obrigatório');
        isValid = false;
      } else if (!CONFIG.VALIDATION.EMAIL_REGEX.test(value.trim())) {
        setError(fieldName, 'Insira um endereço de e-mail válido');
        isValid = false;
      }
      break;

    case 'userAccess':
      if (!value) {
        setError(fieldName, 'Selecione uma função');
        isValid = false;
      }
      break;

    // Caso de login
    case 'loginEmail':
      if (!value.trim()) setError(fieldName, 'Email é obrigatório'), isValid = false;
      else if (!isValidEmail(value.trim())) setError(fieldName, 'Email deve ter um formato válido'), isValid = false;
      break;

    case 'loginPassword':
      if (!value.trim()) setError(fieldName, 'Senha é obrigatória'), isValid = false;
      else if (value.length < 6) setError(fieldName, 'Senha deve ter pelo menos 6 caracteres'), isValid = false;
      break;
  }

  return isValid;
}

export function validateForm(formData) {
  clearErrors();
  let isValid = true;

  Object.entries(formData).forEach(([field, value]) => {
    if (!validateField(field, value)) isValid = false;
  });

  return isValid;
}

// --- Manipulação de UI ---
function setError(fieldName, message) {
  validationErrors.set(fieldName, message);
  showFieldError(fieldName, message);
}

function showFieldError(fieldName, message) {
  const errorElement = document.getElementById(fieldName + "Error");
  const inputElement = document.getElementById(fieldName);

  if (errorElement && inputElement) {
    errorElement.textContent = message;
    errorElement.classList.remove("hidden");
    inputElement.classList.add("border-red-500");
  }
}

function clearUIErrors() {
  const errorFields = ['firstName', 'lastName', 'userEmail', 'userPhone', 'userAccess', 'loginEmail', 'loginPassword'];

  errorFields.forEach(field => {
    const errorElement = document.getElementById(field + "Error");
    const inputElement = document.getElementById(field);

    if (errorElement && inputElement) {
      errorElement.classList.add("hidden");
      inputElement.classList.remove("border-red-500");
    }
  });
}

export function setupRealtimeValidation() {
  const fields = ['firstName', 'lastName', 'userPhone', 'userEmail', 'loginEmail', 'loginPassword'];

  fields.forEach(fieldName => {
    const element = document.getElementById(fieldName);
    if (!element) return;

    element.addEventListener("blur", () => {
      if (element.value.trim()) validateField(fieldName, element.value);
    });

    element.addEventListener("input", (e) => {
      if (fieldName === "userPhone") {
        e.target.value = e.target.value.replace(/\D/g, "");
      }
      const errorElement = document.getElementById(fieldName + "Error");
      if (errorElement && !errorElement.classList.contains("hidden")) {
        errorElement.classList.add("hidden");
        element.classList.remove("border-red-500");
      }
    });
  });

  const userAccessElement = document.getElementById('userAccess');
  if (userAccessElement) {
    userAccessElement.addEventListener("change", () => {
      const errorElement = document.getElementById('userAccessError');
      if (errorElement && !errorElement.classList.contains("hidden")) {
        errorElement.classList.add("hidden");
        userAccessElement.classList.remove("border-red-500");
      }
    });
  }
}

export function getValidationErrors() {
  return new Map(validationErrors);
}
