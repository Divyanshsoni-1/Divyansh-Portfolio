import { apiRequest } from './client';

export function fetchPublicPhotos() {
  return apiRequest('/api/portfolio/photography?limit=200', { method: 'GET' });
}

export function fetchPublicSocialProjects() {
  return apiRequest('/api/portfolio/social-media?limit=50', { method: 'GET' });
}

export function fetchPublicVideos() {
  return apiRequest('/api/portfolio/videography?limit=50', { method: 'GET' });
}

export function fetchPublicTechProjects() {
  return apiRequest('/api/portfolio/tech?limit=50', { method: 'GET' });
}

export function fetchPublicExperience() {
  return apiRequest('/api/portfolio/experience?limit=50', { method: 'GET' });
}

export function fetchPublicSkills() {
  return apiRequest('/api/portfolio/skills', { method: 'GET' });
}

export function fetchPublicSettings() {
  return apiRequest('/api/portfolio/settings', { method: 'GET' });
}
