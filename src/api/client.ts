const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('admin_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<T>;
}

const API_URL_FOR_CUSTOMER = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function customerApiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('customer_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL_FOR_CUSTOMER}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<T>;
}
