const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const API_BASE_URL = RAW_API_BASE.trim().replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function buildUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const hasJsonBody = body !== undefined && !(body instanceof FormData);

  let response;
  try {
    response = await fetch(buildUrl(path), {
      ...rest,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: hasJsonBody && typeof body !== 'string' ? JSON.stringify(body) : body,
    });
  } catch {
    throw new ApiError('Unable to reach the backend API server. Verify it is running.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const apiError = payload?.error || {};
    throw new ApiError(apiError.message || 'Request failed. Please try again.', {
      status: response.status,
      code: apiError.code || 'REQUEST_FAILED',
      details: apiError.details || null,
    });
  }

  return payload;
}
