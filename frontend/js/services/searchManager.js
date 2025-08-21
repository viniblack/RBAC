let onSearchCallback = null;
let searchInput = null;

export function initSearch(onSearch) {
  onSearchCallback = onSearch;
  searchInput = document.querySelector("#searchInput");
  setupSearchEventListeners();
}

function setupSearchEventListeners() {
  if (!searchInput) return;

  searchInput.addEventListener("keyup", (event) => {
    const searchTerm = event.target.value.trim().toLowerCase();

    // Search on Enter or when input is empty
    if (event.key === "Enter" || searchTerm === "") {
      performSearch();
    }
  });

  // Optional: Add debounce for real-time search
  // searchInput.addEventListener("input", debounce(() => {
  //   performSearch();
  // }, 300));
}

function performSearch() {
  if (onSearchCallback) {
    onSearchCallback(getSearchTerm());
  }
}

export function getSearchTerm() {
  return searchInput?.value.trim().toLowerCase() || "";
}

export function clearSearch() {
  if (searchInput) {
    searchInput.value = "";
  }
}

// Utility function for debouncing (commented out above)
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Public method to trigger search programmatically
export function triggerSearch() {
  performSearch();
}