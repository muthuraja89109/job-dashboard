import { describe, expect, it } from 'vitest';
import { calculateReturnBalance, deriveStatus, isOverdue, piecesAtSubcontractor, remainingToDispatch } from './reconciliation';
import type { Order } from '../types/order';
const sample: Order = { id:'JW-1',subcontractor:'Vendor',item:'Part',process:'Cutting',totalQty:100,dispatchedQty:80,acceptedQty:30,rejectedQty:5,reworkQty:5,scrapQty:0,pendingQty:40,ratePerPiece:2,expectedReturnDate:'2026-12-31',status:'Partially Returned',history:[] };
describe('job work reconciliation',()=>{
  it('calculates quantity remaining to dispatch',()=>expect(remainingToDispatch(sample)).toBe(20));
  it('calculates pieces currently at subcontractor',()=>expect(piecesAtSubcontractor(sample)).toBe(40));
  it('calculates remaining balance after a return split',()=>expect(calculateReturnBalance(sample,{accepted:20,rejected:2,rework:3,scrap:0})).toBe(15));
  it('identifies overdue orders with pending pieces',()=>expect(isOverdue({...sample,expectedReturnDate:'2020-01-01'},new Date('2026-11-30T12:00:00'))).toBe(true));
  it('derives closed status when all dispatched pieces are reconciled',()=>expect(deriveStatus({...sample,dispatchedQty:100,acceptedQty:100,pendingQty:0})).toBe('Closed'));
});
