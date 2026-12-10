import { apiRequest } from './client';

function buildQuery(paramsObj = {}) {
  const params = new URLSearchParams();
  Object.entries(paramsObj).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim());
    }
  });
  const str = params.toString();
  return str ? `?${str}` : '';
}

// Dashboard & Analytics
export function fetchAdminDashboardStats() {
  return apiRequest('/api/admin/dashboard', { method: 'GET' });
}

export function fetchAdminAnalyticsOverview(filters = {}) {
  return apiRequest(`/api/admin/analytics/overview${buildQuery(filters)}`, { method: 'GET' });
}

// Photography
export function fetchAdminPhotos(filters = {}) {
  return apiRequest(`/api/admin/photos${buildQuery(filters)}`, { method: 'GET' });
}

export function createAdminPhoto(payload) {
  return apiRequest('/api/admin/photos', { method: 'POST', body: payload });
}

export function updateAdminPhoto(id, payload) {
  return apiRequest(`/api/admin/photos/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
}

export function deleteAdminPhoto(id) {
  return apiRequest(`/api/admin/photos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function reorderAdminPhotos(orderedIds) {
  return apiRequest('/api/admin/photos/reorder', { method: 'PATCH', body: { orderedIds } });
}

// Social Media
export function fetchAdminSocialProjects(filters = {}) {
  return apiRequest(`/api/admin/social-projects${buildQuery(filters)}`, { method: 'GET' });
}

export function createAdminSocialProject(payload) {
  return apiRequest('/api/admin/social-projects', { method: 'POST', body: payload });
}

export function updateAdminSocialProject(id, payload) {
  return apiRequest(`/api/admin/social-projects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteAdminSocialProject(id) {
  return apiRequest(`/api/admin/social-projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function reorderAdminSocialProjects(orderedIds) {
  return apiRequest('/api/admin/social-projects/reorder', {
    method: 'PATCH',
    body: { orderedIds },
  });
}

// Videography
export function fetchAdminVideos() {
  return apiRequest('/api/admin/videos', { method: 'GET' });
}

export function createAdminVideo(payload) {
  return apiRequest('/api/admin/videos', { method: 'POST', body: payload });
}

export function updateAdminVideo(id, payload) {
  return apiRequest(`/api/admin/videos/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
}

export function deleteAdminVideo(id) {
  return apiRequest(`/api/admin/videos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function reorderAdminVideos(orderedIds) {
  return apiRequest('/api/admin/videos/reorder', { method: 'PATCH', body: { orderedIds } });
}

// Tech Projects
export function fetchAdminTechProjects(filters = {}) {
  return apiRequest(`/api/admin/tech-projects${buildQuery(filters)}`, { method: 'GET' });
}

export function createAdminTechProject(payload) {
  return apiRequest('/api/admin/tech-projects', { method: 'POST', body: payload });
}

export function updateAdminTechProject(id, payload) {
  return apiRequest(`/api/admin/tech-projects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteAdminTechProject(id) {
  return apiRequest(`/api/admin/tech-projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function reorderAdminTechProjects(orderedIds) {
  return apiRequest('/api/admin/tech-projects/reorder', {
    method: 'PATCH',
    body: { orderedIds },
  });
}

// Experience
export function fetchAdminExperience(filters = {}) {
  return apiRequest(`/api/admin/experience${buildQuery(filters)}`, { method: 'GET' });
}

export function createAdminExperience(payload) {
  return apiRequest('/api/admin/experience', { method: 'POST', body: payload });
}

export function updateAdminExperience(id, payload) {
  return apiRequest(`/api/admin/experience/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteAdminExperience(id) {
  return apiRequest(`/api/admin/experience/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function reorderAdminExperience(orderedIds) {
  return apiRequest('/api/admin/experience/reorder', { method: 'PATCH', body: { orderedIds } });
}

// Skills & Categories
export function fetchAdminSkills() {
  return apiRequest('/api/admin/skills', { method: 'GET' });
}

export function createSkillCategory(payload) {
  return apiRequest('/api/admin/skill-categories', { method: 'POST', body: payload });
}

export function updateSkillCategory(id, payload) {
  return apiRequest(`/api/admin/skill-categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteSkillCategory(id) {
  return apiRequest(`/api/admin/skill-categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function createSkillItem(payload) {
  return apiRequest('/api/admin/skills', { method: 'POST', body: payload });
}

export function updateSkillItem(id, payload) {
  return apiRequest(`/api/admin/skills/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
}

export function deleteSkillItem(id) {
  return apiRequest(`/api/admin/skills/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// Website Settings
export function fetchAdminSettings() {
  return apiRequest('/api/admin/settings', { method: 'GET' });
}

export function updateAdminSettings(payload) {
  return apiRequest('/api/admin/settings', { method: 'PUT', body: payload });
}
