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
