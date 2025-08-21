import { FIELD_MAP, SORT_DIRECTIONS } from '../core/constants.js';
import { getSorting, setSorting, toggleSortDirection } from '../core/state.js';

let onSortChangeCallback = null;

export function initSorting(onSortChange) {
  onSortChangeCallback = onSortChange;
  setupSortingEventListeners();
}

function setupSortingEventListeners() {
  document.querySelectorAll("th").forEach(th => {
    const text = th.textContent.trim().toLowerCase();

    if (FIELD_MAP[text]) {
      th.style.cursor = "pointer";
      th.addEventListener("click", () => handleSort(text, th));
    }
  });

  // Initial sort indicators
  updateSortIndicators();
}

function handleSort(columnText, headerElement) {
  const field = FIELD_MAP[columnText];
  const { orderBy, direction } = getSorting();

  if (orderBy === field) {
    // Toggle direction for same column
    toggleSortDirection();
  } else {
    // New column, start with ascending
    setSorting(field, SORT_DIRECTIONS.ASC);
  }

  updateSortIndicators();

  if (onSortChangeCallback) {
    onSortChangeCallback();
  }
}

function updateSortIndicators() {
  const { orderBy, direction } = getSorting();

  document.querySelectorAll("th").forEach(th => {
    const originalText = th.textContent.replace(/[\u25B2\u25BC]/g, "").trim();
    const columnKey = originalText.toLowerCase();

    if (FIELD_MAP[columnKey]) {
      const field = FIELD_MAP[columnKey];

      if (field === orderBy) {
        // Add sort indicator
        const indicator = direction === SORT_DIRECTIONS.ASC ? " ▲" : " ▼";
        th.textContent = originalText + indicator;
      } else {
        // Remove sort indicator
        th.textContent = originalText;
      }
    }
  });
}

// Method to programmatically set sort
export function setSort(field, direction) {
  setSorting(field, direction);
  updateSortIndicators();
}

// Get current sort state
export function getCurrentSort() {
  return getSorting();
}