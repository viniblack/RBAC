export const createPasswordToggle = (config = {}) => {
  const {
    toggleButtonId = "togglePassword",
    passwordInputId = "password",
    eyeIconId = "eyeIcon",
    eyeOffIconId = "eyeOffIcon"
  } = config;

  const toggleButton = document.getElementById(toggleButtonId);
  const passwordInput = document.getElementById(passwordInputId);
  const eyeIcon = document.getElementById(eyeIconId);
  const eyeOffIcon = document.getElementById(eyeOffIconId);

  const validateElements = () => {
    return toggleButton && passwordInput && eyeIcon && eyeOffIcon;
  };

  if (!validateElements()) {
    console.warn("PasswordToggle: Required elements not found");
    return { destroy: () => { } }; // Return empty cleanup function
  }

  const toggleIcons = () => {
    eyeIcon.classList.toggle("hidden");
    eyeOffIcon.classList.toggle("hidden");
  };

  const handleToggle = () => {
    const isPasswordType = passwordInput.getAttribute("type") === "password";

    passwordInput.setAttribute("type", isPasswordType ? "text" : "password");
    toggleIcons();

    // Focus no input após toggle para melhor UX
    passwordInput.focus();
  };

  // Bind event
  toggleButton.addEventListener("click", handleToggle);

  // Return utility functions and cleanup
  return {
    // Method to set initial state
    setPasswordVisible: (visible) => {
      passwordInput.setAttribute("type", visible ? "text" : "password");

      if (visible) {
        eyeIcon.classList.add("hidden");
        eyeOffIcon.classList.remove("hidden");
      } else {
        eyeIcon.classList.remove("hidden");
        eyeOffIcon.classList.add("hidden");
      }
    },

    // Manual toggle function
    toggle: handleToggle,

    // Cleanup function
    destroy: () => {
      toggleButton.removeEventListener("click", handleToggle);
    }
  };
};