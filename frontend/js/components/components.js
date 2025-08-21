import { CONFIG, ACCESS_LEVELS } from '../core/constants.js';

export function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `flex items-center w-full max-w-xs p-4 mb-4 text-gray-500 bg-white rounded-lg shadow-sm dark:text-gray-400 dark:bg-gray-800 animate-fade-in`;

  const iconColor = type === "success"
    ? "text-green-500 bg-green-100 dark:bg-green-800 dark:text-green-200"
    : "text-red-500 bg-red-100 dark:bg-red-800 dark:text-red-200";

  const icon = type === "success"
    ? `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
         <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/>
       </svg>`
    : `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
         <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 11.793a1 1 0 1 1-1.414 1.414L10 11.414l-2.293 2.293a1 1 0 0 1-1.414-1.414L8.586 10 6.293 7.707a1 1 0 0 1 1.414-1.414L10 8.586l2.293-2.293a1 1 0 0 1 1.414 1.414L11.414 10l2.293 2.293Z"/>
       </svg>`;

  toast.innerHTML = `
    <div class="inline-flex items-center justify-center shrink-0 w-8 h-8 ${iconColor} rounded-lg">
      ${icon}
    </div>
    <div class="ms-3 text-sm font-normal">${message}</div>
    <button type="button" class="ms-auto text-gray-400 hover:text-gray-900 rounded-lg p-1.5 hover:bg-gray-100 inline-flex items-center justify-center h-8 w-8" aria-label="Close">
      <svg class="w-3 h-3" fill="none" viewBox="0 0 14 14">
        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
      </svg>
    </button>
  `;

  container.appendChild(toast);

  // Botão de fechar
  toast.querySelector("button").addEventListener("click", () => toast.remove());

  // Auto-remove
  setTimeout(() => toast.remove(), CONFIG.UI.TOAST_DURATION);
}

export function getAccessTagStyle(access) {
  switch (access.toLowerCase()) {
    case ACCESS_LEVELS.ADMIN:
      return "bg-green-100 text-green-800";
    case ACCESS_LEVELS.OPERATOR:
      return "bg-blue-100 text-blue-800";
    case ACCESS_LEVELS.VIEWER:
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function renderSkeleton(rows = 5) {
  const tbody = document.querySelector("#userTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  for (let i = 0; i < rows; i++) {
    const row = document.createElement("tr");
    row.className = "animate-pulse";

    row.innerHTML = `
      <td class="px-6 py-4"><div class="h-4 bg-gray-300 rounded w-10"></div></td>
      <td class="px-6 py-4"><div class="h-4 bg-gray-300 rounded w-32"></div></td>
      <td class="px-6 py-4"><div class="h-4 bg-gray-300 rounded w-40"></div></td>
      <td class="px-6 py-4"><div class="h-4 bg-gray-300 rounded w-24"></div></td>
      <td class="px-6 py-4"><div class="h-4 bg-gray-300 rounded w-20"></div></td>
      <td class="px-6 py-4"><div class="h-4 bg-gray-300 rounded w-12"></div></td>
      <td class="px-6 py-4">
        <div class="flex space-x-2">
          <div class="h-4 bg-gray-300 rounded w-6"></div>
          <div class="h-4 bg-gray-300 rounded w-6"></div>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  }
}

export function createPageButton(pageNumber, currentPage, onClick) {
  const btn = document.createElement("button");
  btn.textContent = pageNumber;
  btn.className = `px-3 py-1 rounded border ${pageNumber === currentPage
    ? 'bg-primary-green text-white'
    : 'bg-white hover:bg-gray-100'
    }`;
  btn.addEventListener("click", () => onClick(pageNumber));
  return btn;
}

export function createEllipsis() {
  const dots = document.createElement("span");
  dots.textContent = "...";
  dots.className = "px-2";
  return dots;
}

export function createPerPageSelect(currentPerPage, onChange) {
  const select = document.createElement("select");
  select.className = "ml-4 border rounded px-2 py-1";

  CONFIG.PAGINATION.AVAILABLE_PER_PAGE.forEach((n) => {
    const option = document.createElement("option");
    option.value = n;
    option.textContent = `${n} / página`;
    if (n === currentPerPage) option.selected = true;
    select.appendChild(option);
  });

  select.addEventListener("change", (e) => onChange(parseInt(e.target.value)));
  return select;
}

export function createNavigationButton(text, disabled, onClick) {
  const btn = document.createElement("button");
  btn.innerHTML = text;
  btn.className = `px-3 py-1 border rounded ${disabled
    ? 'bg-gray-200 cursor-not-allowed'
    : 'bg-white hover:bg-gray-100'
    }`;
  btn.disabled = disabled;
  if (!disabled) {
    btn.addEventListener("click", onClick);
  }
  return btn;
}