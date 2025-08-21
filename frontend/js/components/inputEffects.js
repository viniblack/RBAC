export const createInputEffects = (inputSelectors = 'input[type="email"], input[type="password"]') => {
  const inputs = document.querySelectorAll(inputSelectors);
  const focusClasses = ["ring-2", "ring-brand-green"];

  const handleFocus = (event) => {
    const parentElement = event.target.parentElement;
    parentElement.classList.add(...focusClasses);
  };

  const handleBlur = (event) => {
    const parentElement = event.target.parentElement;
    parentElement.classList.remove(...focusClasses);
  };

  // Bind events to all inputs
  inputs.forEach((input) => {
    input.addEventListener("focus", handleFocus);
    input.addEventListener("blur", handleBlur);
  });

  // Return object with utility functions and cleanup
  return {
    // Method to add new input dynamically
    addInput: (inputElement) => {
      inputElement.addEventListener("focus", handleFocus);
      inputElement.addEventListener("blur", handleBlur);
    },

    // Method to customize focus classes
    setFocusClasses: (classes) => {
      focusClasses.length = 0;
      focusClasses.push(...(Array.isArray(classes) ? classes : [classes]));
    },

    // Cleanup function
    destroy: () => {
      inputs.forEach((input) => {
        input.removeEventListener("focus", handleFocus);
        input.removeEventListener("blur", handleBlur);
      });
    }
  };
};