// API service file mapping to backend routes

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Helper function for API requests
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Dashboard APIs
export const dashboardAPI = {
  // Admin Dashboard
  getDailyFinanceReports: (date) => apiRequest(`/dashboard/finance/reports?date=${date}`),
  getProductProfitability: (period = 'monthly') => apiRequest(`/dashboard/products/profitability?period=${period}`),
  getAgentAttendance: (date) => apiRequest(`/dashboard/attendance?date=${date}`),
  getAuditLog: (filters) => {
    const params = new URLSearchParams(filters).toString();
    return apiRequest(`/dashboard/audit?${params}`);
  },

  // Doctor Dashboard
  getPatientQueue: () => apiRequest('/dashboard/queue'),
  getPatientSalesHistory: (patientId) => apiRequest(`/dashboard/patients/${patientId}/sales`),
  
  // Pharmacist Dashboard
  getInventory: (filters) => {
    const params = new URLSearchParams(filters || {}).toString();
    return apiRequest(`/dashboard/inventory?${params}`);
  },
  getLowStockAlerts: () => apiRequest('/dashboard/inventory/low-stock'),
  
  // Patient Portal
  getPatientRecords: () => apiRequest('/dashboard/patient/records'),
  getActivePrescriptions: () => apiRequest('/dashboard/patient/prescriptions'),
};

// Sales APIs (Prescriptions)
export const salesAPI = {
  getAll: (filters) => {
    const params = new URLSearchParams(filters || {}).toString();
    return apiRequest(`/sales?${params}`);
  },
  getById: (id) => apiRequest(`/sales/${id}`),
  create: (data) => apiRequest('/sales', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/sales/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiRequest(`/sales/${id}`, { method: 'DELETE' }),
  getSalesAttributes: () => apiRequest('/sales/attributes'), // For medication variants
};

// Office APIs
export const officeAPI = {
  // Attendance
  checkIn: () => apiRequest('/office/attendance/check-in', { method: 'POST' }),
  checkOut: () => apiRequest('/office/attendance/check-out', { method: 'POST' }),
  getAttendanceStatus: () => apiRequest('/office/attendance/status'),
  
  // Finance
  getIncomeExpenses: (period) => apiRequest(`/office/finance?period=${period}`),
  
  // Audit
  logAction: (action, details) => apiRequest('/office/audit/log', {
    method: 'POST',
    body: JSON.stringify({ action, details }),
  }),
};

// Inventory APIs
export const inventoryAPI = {
  getAll: (filters) => {
    const params = new URLSearchParams(filters || {}).toString();
    return apiRequest(`/inventory?${params}`);
  },
  getById: (id) => apiRequest(`/inventory/${id}`),
  update: (id, data) => apiRequest(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  dispense: (data) => apiRequest('/inventory/dispense', { method: 'POST', body: JSON.stringify(data) }),
  getLowStock: () => apiRequest('/inventory/low-stock'),
};

// Internal Support/Ticketing APIs
export const supportAPI = {
  getAllTickets: (filters) => {
    const params = new URLSearchParams(filters || {}).toString();
    return apiRequest(`/support/tickets?${params}`);
  },
  getTicketById: (id) => apiRequest(`/support/tickets/${id}`),
  createTicket: (data) => apiRequest('/support/tickets', { method: 'POST', body: JSON.stringify(data) }),
  assignTicket: (ticketId, assigneeId) => apiRequest(`/support/tickets/${ticketId}/assign`, {
    method: 'POST',
    body: JSON.stringify({ assigneeId }),
  }),
  resolveTicket: (ticketId) => apiRequest(`/support/tickets/${ticketId}/resolve`, { method: 'POST' }),
  updateTicket: (id, data) => apiRequest(`/support/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Notification APIs
export const notificationAPI = {
  getAll: () => apiRequest('/notifications'),
  markAsRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'POST' }),
  markAllAsRead: () => apiRequest('/notifications/read-all', { method: 'POST' }),
  getUnreadCount: () => apiRequest('/notifications/unread-count'),
};

// Patient APIs
export const patientAPI = {
  getAll: (filters) => {
    const params = new URLSearchParams(filters || {}).toString();
    return apiRequest(`/patients?${params}`);
  },
  getById: (id) => apiRequest(`/patients/${id}`),
  getMedicalHistory: (id) => apiRequest(`/patients/${id}/history`),
};

// Auth APIs
export const authAPI = {
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getCurrentUser: () => apiRequest('/auth/me'),
  refreshToken: () => apiRequest('/auth/refresh', { method: 'POST' }),
};

export default {
  dashboard: dashboardAPI,
  sales: salesAPI,
  office: officeAPI,
  inventory: inventoryAPI,
  support: supportAPI,
  notification: notificationAPI,
  patient: patientAPI,
  auth: authAPI,
};

