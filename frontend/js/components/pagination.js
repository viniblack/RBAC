import { CONFIG } from '../core/constants.js';
import { createPageButton, createEllipsis, createPerPageSelect, createNavigationButton } from './components.js';
import { getPagination, setPagination } from '../core/state.js';

let onPageChangeCallback = null;
let onPerPageChangeCallback = null;

export function initPagination(onPageChange, onPerPageChange) {
  onPageChangeCallback = onPageChange;
  onPerPageChangeCallback = onPerPageChange;
}

export function renderPagination() {
  const pagination = document.querySelector("#pagination");
  if (!pagination) return;

  pagination.innerHTML = "";

  const { currentPage, totalPages, perPage } = getPagination();

  // Previous button
  const prevBtn = createNavigationButton(
    "&lt;",
    currentPage === 1,
    () => handlePageChange(currentPage - 1)
  );
  pagination.appendChild(prevBtn);

  // Page numbers
  renderPageNumbers(pagination, currentPage, totalPages);

  // Next button
  const nextBtn = createNavigationButton(
    "&gt;",
    currentPage === totalPages,
    () => handlePageChange(currentPage + 1)
  );
  pagination.appendChild(nextBtn);

  // Per page selector
  const perPageSelect = createPerPageSelect(
    perPage,
    (newPerPage) => handlePerPageChange(newPerPage)
  );
  pagination.appendChild(perPageSelect);
}

function renderPageNumbers(container, currentPage, totalPages) {
  if (totalPages <= CONFIG.PAGINATION.MAX_VISIBLE_PAGES) {
    // Show all pages if total is small
    for (let i = 1; i <= totalPages; i++) {
      const btn = createPageButton(i, currentPage, handlePageChange);
      container.appendChild(btn);
    }
  } else {
    // Show pages with ellipsis for large page counts
    renderPagesWithEllipsis(container, currentPage, totalPages);
  }
}

function renderPagesWithEllipsis(container, currentPage, totalPages) {
  // Always show first page
  container.appendChild(createPageButton(1, currentPage, handlePageChange));

  // Add ellipsis if needed before current range
  if (currentPage > 4) {
    container.appendChild(createEllipsis());
  }

  // Show pages around current page
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    const btn = createPageButton(i, currentPage, handlePageChange);
    container.appendChild(btn);
  }

  // Add ellipsis if needed after current range
  if (currentPage < totalPages - 3) {
    container.appendChild(createEllipsis());
  }

  // Always show last page (if different from first)
  if (totalPages > 1) {
    container.appendChild(createPageButton(totalPages, currentPage, handlePageChange));
  }
}

function handlePageChange(page) {
  if (onPageChangeCallback) {
    onPageChangeCallback(page);
  }
}

function handlePerPageChange(newPerPage) {
  const currentPagination = getPagination();
  setPagination({ ...currentPagination, perPage: newPerPage });

  if (onPerPageChangeCallback) {
    onPerPageChangeCallback(1); // Reset to page 1 when changing per page
  }
}