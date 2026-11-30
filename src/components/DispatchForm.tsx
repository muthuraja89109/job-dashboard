import { useState } from 'react';
import type { DispatchPayload, Order } from '../types/order';
import { remainingToDispatch } from '../utils/reconciliation';
export default function DispatchForm({ order, onSubmit, onCancel, busy }: { order: Order; onSubmit: (p: DispatchPayload)=>void; onCancel:()=>void; busy:boolean }) {
  const [challanNo,setChallanNo]=useState(''); const [date,setDate]=useState(new Date().toISOString().slice(0,10)); const [quantity,setQuantity]=useState('');
  const remaining=remainingToDispatch(order); const qty=Number(quantity); const error=quantity !== '' && (!Number.isInteger(qty)||qty<=0||qty>remaining) ? `Enter a whole number between 1 and ${remaining.toLocaleString('en-IN')}.` : '';
  const valid=challanNo.trim().length>0 && date.length>0 && quantity!=='' && !error && remaining>0;
  return <form onSubmit={e=>{e.preventDefault();if(valid)onSubmit({challanNo:challanNo.trim(),date,quantity:qty})}} className="form-stack">
    <div className="form-context"><span>Remaining to dispatch</span><strong>{remaining.toLocaleString('en-IN')} <small>pieces</small></strong></div>
    <label className="field"><span>Delivery challan number <b>*</b></span><input required value={challanNo} onChange={e=>setChallanNo(e.target.value)} placeholder="e.g. DC-1120"/></label>
    <label className="field"><span>Dispatch date <b>*</b></span><input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label className="field"><span>Quantity to dispatch <b>*</b></span><input required type="number" min="1" max={remaining} step="1" value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder="Enter pieces"/>{error&&<small className="field-error">{error}</small>}</label>
    {remaining===0&&<p className="field-error">The full order quantity has already been dispatched.</p>}
    <div className="form-actions"><button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button><button className="btn btn-primary" disabled={!valid||busy}>{busy?'Saving…':'Confirm dispatch'}</button></div>
  </form>;
}
