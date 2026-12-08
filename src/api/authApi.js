import { apiRequest } from './client';

export function loginWithCredentials({ email, password }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function fetchCurrentAdmin() {
  return apiRequest('/api/auth/me', {
    method: 'GET',
  });
}

export function logoutAdminSession() {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
  });
}
