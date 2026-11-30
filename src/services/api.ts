import type { DispatchPayload, Order, ReturnPayload } from '../types/order';
const BASE = 'http://localhost:3001';
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } });
  if (!response.ok) throw new Error(`Request failed (${response.status}). Please try again.`);
  return response.json() as Promise<T>;
}
export const api = {
  getOrders: (params = '') => request<Order[]>(`/orders${params}`),
  getOrder: (id: string) => request<Order>(`/orders/${id}`),
  dispatch: (id: string, payload: DispatchPayload) => request<Order>(`/orders/${id}/dispatch`, { method: 'POST', body: JSON.stringify(payload) }),
  returnItems: (id: string, payload: ReturnPayload) => request<Order>(`/orders/${id}/return`, { method: 'POST', body: JSON.stringify(payload) })
};
