export interface OrderToppingPayload {
  id: number;
  name: string;
  price: number;
}

export interface OrderItemPayload {
  menu_item_id: number;
  name: string;
  price: number;
  qty: number;
  spice_level: number;
  toppings: OrderToppingPayload[];
}

export interface CreateOrderPayload {
  customer_name: string;
  pickup_time: string;
  items: OrderItemPayload[];
  total: number;
}

export interface Order {
  ID: number;
  customer_name: string;
  pickup_time: string;
  total: number;
  status: string;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const API_URL = process.env.VITE_API_URL || 'http://localhost:8080';
  const token = localStorage.getItem('customer_token');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}/api/orders`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}
