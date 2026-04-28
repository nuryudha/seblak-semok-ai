import { apiFetch } from './client';

export interface Topping {
  ID: number;
  name: string;
  price: number;
  image: string;
  available: boolean;
}

export interface ToppingInput {
  name: string;
  price: number;
  image?: string;
  available?: boolean;
}

export const getToppings = () => apiFetch<Topping[]>('/api/toppings');
export const createTopping = (data: ToppingInput) => apiFetch<Topping>('/api/toppings', { method: 'POST', body: JSON.stringify(data) });
export const updateTopping = (id: number, data: ToppingInput) => apiFetch<Topping>(`/api/toppings/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteTopping = (id: number) => apiFetch<{ message: string }>(`/api/toppings/${id}`, { method: 'DELETE' });
