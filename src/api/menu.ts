import { apiFetch } from './client';

export interface MenuItem {
  ID: number;
  name: string;
  price: number;
  rating: number;
  image: string;
  description: string;
  available: boolean;
}

export interface MenuItemInput {
  name: string;
  price: number;
  rating?: number;
  image?: string;
  description?: string;
  available?: boolean;
}

export const getMenu = () => apiFetch<MenuItem[]>('/api/menu');
export const createMenuItem = (data: MenuItemInput) => apiFetch<MenuItem>('/api/menu', { method: 'POST', body: JSON.stringify(data) });
export const updateMenuItem = (id: number, data: MenuItemInput) => apiFetch<MenuItem>(`/api/menu/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteMenuItem = (id: number) => apiFetch<{ message: string }>(`/api/menu/${id}`, { method: 'DELETE' });
export const toggleMenuItemAvailability = (id: number) => apiFetch<MenuItem>(`/api/menu/${id}/availability`, { method: 'PATCH' });
