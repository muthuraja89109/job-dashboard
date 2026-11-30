
export type OrderStatus =
  | 'Open'
  | 'Partially Dispatched'
  | 'In Process'
  | 'Partially Returned'
  | 'Closed';

export type HistoryEntry = {
  type: 'Dispatch' | 'Return';
  date: string;
  quantities: number;
  challanNo?: string;
  accepted?: number;
  rejected?: number;
  rework?: number;
  scrap?: number;
};

export type Order = {
  id: string;
  subcontractor: string;
  item: string;
  process: string;
  totalQty: number;
  dispatchedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  reworkQty: number;
  scrapQty: number;
  pendingQty: number;
  ratePerPiece: number;
  expectedReturnDate: string;
  status: OrderStatus;
  history: HistoryEntry[];
};

export type DispatchPayload = {
  challanNo: string;
  date: string;
  quantity: number;
};

export type ReturnPayload = {
  accepted: number;
  rejected: number;
  rework: number;
  scrap: number;
};
