const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, isConfigError = false, isRateLimited = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isConfigError = isConfigError;
    this.isRateLimited = isRateLimited;
  }
}

async function parseResponse(response) {
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const detail = data?.detail || 'Something went wrong while contacting the stylist server.';
    if (response.status === 429) {
      throw new ApiError(detail, { status: 429, isRateLimited: true });
    }
    if (response.status === 503) {
      throw new ApiError(detail, { status: 503, isConfigError: true });
    }
    throw new ApiError(detail, { status: response.status });
  }

  return data;
}

async function request(path, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${path}`, options);
    return await parseResponse(response);
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(
      'Unable to reach the backend server. Make sure the FastAPI server is running on port 8000.',
      { status: 0 }
    );
  }
}

export function checkHealth() {
  return request('/health');
}

export function fetchFestivals() {
  return request('/api/festivals');
}

export function tagItemImage(blob, filename = 'garment.jpg') {
  const formData = new FormData();
  formData.append('file', blob, filename);
  return request('/api/tag-item', {
    method: 'POST',
    body: formData,
  });
}

export function generateOutfits(payload) {
  return request('/api/outfits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function generateTravelPlan(payload) {
  return request('/api/travel-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function apiRegister({ name, email, password, fashionCategory }) {
  return request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      email,
      password,
      fashion_category: fashionCategory,
    }),
  });
}

export function apiLogin({ email, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export function apiUpdateProfile(token, fashionCategory) {
  return request('/api/auth/profile', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ fashion_category: fashionCategory }),
  });
}

export function apiFetchUserState(token) {
  return request('/api/state', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function apiSaveUserState(token, payload) {
  return request('/api/state', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}
