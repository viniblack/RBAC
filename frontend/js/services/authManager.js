let currentUser = null;

// Elementos do DOM
const authElements = {
  userMenuBtn: document.getElementById("userMenuBtn"),
  userDropdown: document.getElementById("userDropdown"),
  logoutBtn: document.getElementById("logoutBtn"),
  userNameElement: document.getElementById("userName"),
  userRoleElement: document.getElementById("userRole")
};

export function initAuth() {
  const isAuthenticated = loadUserFromStorage();
  if (isAuthenticated) {
    setupAuthEventListeners();
  }
  return isAuthenticated;
}

function loadUserFromStorage() {
  const userData = localStorage.getItem("user");

  if (!userData) {
    redirectToLogin();
    return false;
  }

  try {
    currentUser = JSON.parse(userData);
    updateUserDisplay();
    return true;
  } catch (error) {
    console.error("Erro ao parsear dados do usuário:", error);
    logout();
    return false;
  }
}

function updateUserDisplay() {
  if (authElements.userNameElement && currentUser) {
    authElements.userNameElement.textContent = currentUser.name;
    authElements.userRoleElement.textContent = currentUser.role;
  }
}

function setupAuthEventListeners() {
  // Toggle dropdown
  if (authElements.userMenuBtn && authElements.userDropdown) {
    authElements.userMenuBtn.addEventListener("click", () => {
      authElements.userDropdown.classList.toggle("hidden");
    });
  }

  // Logout button
  if (authElements.logoutBtn) {
    authElements.logoutBtn.addEventListener("click", logout);
  }

  // Close dropdown when clicking outside
  document.addEventListener("click", (e) => {
    if (authElements.userMenuBtn && authElements.userDropdown &&
      !authElements.userMenuBtn.contains(e.target) &&
      !authElements.userDropdown.contains(e.target)) {
      authElements.userDropdown.classList.add("hidden");
    }
  });
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  currentUser = null;
  redirectToLogin();
}

function redirectToLogin() {
  window.location.href = "./";
}

export function getUser() {
  return currentUser;
}

export function isAuthenticated() {
  return !!currentUser && !!localStorage.getItem("token");
}

export function getToken() {
  return localStorage.getItem("token");
}

export function hasPermission(permission) {
  if (!currentUser || !currentUser.permissions) {
    return false;
  }
  return currentUser.permissions.includes(permission);
}

export function isAdmin() {
  return currentUser?.role_name?.toLowerCase() === 'admin';
}

export function isOperator() {
  return currentUser?.role_name?.toLowerCase() === 'operator';
}

export function isViewer() {
  return currentUser?.role_name?.toLowerCase() === 'viewer';
}