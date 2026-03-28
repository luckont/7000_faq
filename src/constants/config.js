// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || '',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000
};

// App Configuration
export const APP_CONFIG = {
  NAME: '7000 FAQ',
  VERSION: '1.0.0',
  THEME: {
    primary: '#990E31',
    surface: '#FDF2F4',
    border: '#E5E7EB'
  },
  LAYOUT: {
    sidebarWidth: 256,
    headerHeight: 64
  }
};

// Validation Rules
export const VALIDATION_RULES = {
  email: {
    required: false,
    email: true
  },
  title: {
    required: true,
    minLength: 5
  },
  code: {
    required: true,
    minLength: 3
  },
  content: {
    required: true,
    minLength: 10
  }
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối internet.',
  TIMEOUT_ERROR: 'Yêu cầu quá thời gian. Vui lòng thử lại.',
  UNAUTHORIZED: 'Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.',
  FORBIDDEN: 'Bạn không có quyền truy cập tài nguyên này.',
  SERVER_ERROR: 'Lỗi server. Vui lòng thử lại sau.',
  VALIDATION_ERROR: 'Dữ liệu nhập vào không hợp lệ.',
  GENERIC_ERROR: 'Đã xảy ra lỗi không mong muốn.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  POST_CREATED: 'Tạo bài viết thành công!',
  POST_UPDATED: 'Cập nhật bài viết thành công!',
  POST_DELETED: 'Xóa bài viết thành công!',
  FEEDBACK_SENT: 'Gửi phản hồi thành công!',
  FEEDBACK_RESOLVED: 'Đánh dấu xử lý phản hồi thành công!'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  ADMIN_TOKEN: 'admin_access_token',
  USER_PREFERENCES: 'user_preferences',
  LAST_SEARCH: 'last_search'
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  CATEGORY: '/category/:slug',
  DETAIL: '/detail/:id',
  SEARCH: '/search',
  FEEDBACK: '/feedback',
  ADMIN: '/admin',
  ADMIN_NEW: '/admin/new',
  ADMIN_EDIT: '/admin/edit/:id'
};