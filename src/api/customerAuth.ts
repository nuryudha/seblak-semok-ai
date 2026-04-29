const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export interface CustomerLoginResponse {
  token: string;
  name: string;
  email: string;
  role: string;
}

export interface CustomerRegisterResponse {
  id: number;
  email: string;
  name: string;
}

export async function customerLogin(email: string, password: string): Promise<CustomerLoginResponse> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Login gagal');
  }

  return res.json();
}

export async function customerRegister(name: string, email: string, password: string): Promise<CustomerRegisterResponse> {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Registrasi gagal');
  }

  return res.json();
}
