export const CONFIG = {
  PAGINATION: {
    DEFAULT_PER_PAGE: 5,
    AVAILABLE_PER_PAGE: [5, 10, 20, 50],
    MAX_VISIBLE_PAGES: 7
  },
  VALIDATION: {
    MIN_NAME_LENGTH: 3,
    MIN_PHONE_LENGTH: 8,
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    DEFAULT_PASSWORD: 'senha123'
  },
  UI: {
    TOAST_DURATION: 3000,
    MODAL_FOCUS_DELAY: 100
  }
};

export const ACCESS_LEVELS = {
  ADMIN: 'admin',
  OPERATOR: 'operator',
  VIEWER: 'viewer'
};

export const SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc'
};

export const FIELD_MAP = {
  "id": "id",
  "status": "deleted_at"
};