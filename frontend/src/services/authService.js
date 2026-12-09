import api from "./api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

export const ROLES = {
  ADMIN: "admin",
  STUDENT: "student",
};

export const ROLE_PERMISSIONS = {
  [ROLES.STUDENT]: [
    "student:dashboard",
    "student:view_profile",
    "student:view_courses",
    "student:register_course",
    "student:view_registrations",
  ],
  [ROLES.ADMIN]: [
    "admin:dashboard",
    "admin:view_students",
    "admin:manage_registrations",
    "admin:manage_departments",
    "admin:manage_courses",
  ],
};

export function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getUserPermissions(user = getCurrentUser()) {
  if (!user?.role) return [];
  return ROLE_PERMISSIONS[user.role] || [];
}

export function hasRole(allowedRoles, user = getCurrentUser()) {
  if (!user?.role) return false;
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return roles.includes(user.role);
}

export function hasPermission(permission, user = getCurrentUser()) {
  if (!permission) return true;
  return getUserPermissions(user).includes(permission);
}

export async function login(email, password) {
  const response = await api.post("/auth/login", {
    email: email.trim(),
    password,
  });

  const { token, user } = response.data || {};
  if (!token || !user) {
    throw new Error("Invalid login response from server.");
  }

  saveAuth(token, user);
  return response.data;
}

export async function registerStudent(payload) {
  const response = await api.post("/auth/register", payload);
  return response.data;
}

export function logout() {
  clearAuth();
}

const authService = {
  ROLES,
  ROLE_PERMISSIONS,
  login,
  registerStudent,
  logout,
  saveAuth,
  getToken,
  getCurrentUser,
  clearAuth,
  getUserPermissions,
  hasRole,
  hasPermission,
};

export default authService;
