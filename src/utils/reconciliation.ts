import type { Order, ReturnPayload } from '../types/order';
export function remainingToDispatch(order: Order): number { return Math.max(0, order.totalQty - order.dispatchedQty); }
export function piecesAtSubcontractor(order: Order): number {
  return Math.max(0, order.dispatchedQty - order.acceptedQty - order.rejectedQty - order.reworkQty - order.scrapQty);
}
export function calculateReturnBalance(order: Order, values: ReturnPayload): number {
  return piecesAtSubcontractor(order) - values.accepted - values.rejected - values.rework - values.scrap;
}

export function isOverdue(order: Order, today = new Date()): boolean {
  const pendingAtVendor = piecesAtSubcontractor(order);

  const dueDate = new Date(`${order.expectedReturnDate}T23:59:59`);

  return pendingAtVendor > 0 && dueDate < today;
}

export function deriveStatus(order: Order): Order['status'] {
  const pending = piecesAtSubcontractor(order);

  const returned =
    order.acceptedQty +
    order.rejectedQty +
    order.reworkQty +
    order.scrapQty;

  if (order.dispatchedQty === order.totalQty && pending === 0) {
    return 'Closed';
  }

  if (order.dispatchedQty === 0) {
    return 'Open';
  }

  if (returned === 0 && order.dispatchedQty < order.totalQty) {
    return 'Partially Dispatched';
  }

  if (returned > 0 && pending > 0) {
    return 'Partially Returned';
  }

  return 'In Process';
}