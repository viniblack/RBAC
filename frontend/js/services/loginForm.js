import { login } from "../lib/http/authAPI.js";
import { validateLoginForm } from "../utils/validation.js";
import { showToast } from '../components/components.js';

let isSubmitting = false;

export const createLoginFormService = (formSelector = "#loginForm") => {
  const form = document.querySelector(formSelector);

  if (!form) {
    throw new Error(`Form with selector "${formSelector}" not found`);
  }

  const getFormData = () => ({
    email: form.querySelector("#email").value.trim(),
    password: form.querySelector("#password").value
  });

  const validateForm = ({ email, password }) => {
    const validation = validateLoginForm({ email, password });

    if (!validation.isValid) {
      showToast(validation.message, "error")
      return false;
    }

    return true;
  };

  const handleLoginSuccess = (response) => {
    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.user));

    showToast("Login realizado com sucesso!", "success")

    setTimeout(() => {
      window.location.href = "./dashboard.html";
    }, 500);
  };

  const handleLoginError = (message) => {
    showToast(message, "error")
    console.error("Falha no login:", message);
  };

  const setSubmitting = (submitting) => {
    isSubmitting = submitting;
    const submitButton = form.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = submitting;
      submitButton.textContent = submitting ? "Entrando..." : "Entrar";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const formData = getFormData();

    if (!validateForm(formData)) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await login(formData);

      if (response.success) {
        handleLoginSuccess(response);
      } else {
        handleLoginError(response.message);
      }
    } catch (error) {
      handleLoginError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Bind events
  form.addEventListener("submit", handleSubmit);

  // Return cleanup function
  return () => {
    form.removeEventListener("submit", handleSubmit);
  };
};