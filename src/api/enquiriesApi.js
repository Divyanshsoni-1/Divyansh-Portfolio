import { apiRequest } from './client';

export function submitPublicEnquiry({ name, email, phone = '', subject, message, companyWebsite = '' }) {
  return apiRequest('/api/enquiries', {
    method: 'POST',
    body: {
      name,
      email,
      phone,
      subject,
      message,
      companyWebsite,
    },
  });
}

export function fetchAdminEnquiries({ status = 'All', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'All') {
    params.set('status', status);
  }
  if (search && search.trim()) {
    params.set('search', search.trim());
  }

  const queryString = params.toString();
  return apiRequest(`/api/admin/enquiries${queryString ? `?${queryString}` : ''}`, {
    method: 'GET',
  });
}

export function fetchAdminEnquiryById(id) {
  return apiRequest(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

export function updateAdminEnquiryStatus(id, status) {
  return apiRequest(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { status },
  });
}

export function deleteAdminEnquiry(id) {
  return apiRequest(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
