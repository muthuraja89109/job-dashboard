import { useMemo, useState } from 'react';
import type { Order, ReturnPayload } from '../types/order';
import { piecesAtSubcontractor } from '../utils/reconciliation';
const fields: {key:keyof ReturnPayload;label:string;hint:string}[]=[{key:'accepted',label:'Accepted',hint:'Passed inspection'},{key:'rejected',label:'Rejected',hint:'Not accepted'},{key:'rework',label:'Rework',hint:'Requires correction'},{key:'scrap',label:'Scrap',hint:'Unusable pieces'}];
export default function ReturnForm({order,onSubmit,onCancel,busy}:{order:Order;onSubmit:(p:ReturnPayload)=>void;onCancel:()=>void;busy:boolean}) {
  const [values,setValues]=useState<ReturnPayload>({accepted:0,rejected:0,rework:0,scrap:0}); const [confirm,setConfirm]=useState(false);
  const available=piecesAtSubcontractor(order); const total=Object.values(values).reduce((a,b)=>a+b,0); const balance=available-total;
  const invalid=Object.values(values).some(v=>!Number.isInteger(v)||v<0)||total>available;
  const update=(key:keyof ReturnPayload,value:string)=>setValues(v=>({...v,[key]:value===''?0:Number(value)}));
  const valid=total>0&&!invalid;
  const submit=()=>{if(valid&&!busy){onSubmit(values);setConfirm(false)}};
  return <form onSubmit={e=>{e.preventDefault();if(valid)setConfirm(true)}} className="form-stack">
    <div className="form-context"><span>Pieces currently at subcontractor</span><strong>{available.toLocaleString('en-IN')} <small>pieces</small></strong></div>
    <div className="return-grid">{fields.map(f=><label className="field" key={f.key}><span>{f.label}</span><input type="number" min="0" step="1" value={values[f.key]||''} onChange={e=>update(f.key,e.target.value)} placeholder="0"/><small>{f.hint}</small></label>)}</div>
    <div className={`balance-card ${balance<0?'balance-error':''}`}><span>Remaining after this return</span><strong>{balance.toLocaleString('en-IN')} pieces</strong><small>{total.toLocaleString('en-IN')} of {available.toLocaleString('en-IN')} pieces allocated</small></div>
    {invalid&&<p className="field-error">The return quantities must be whole numbers and cannot exceed {available.toLocaleString('en-IN')} pieces at the subcontractor.</p>}
    <div className="form-actions"><button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button><button className="btn btn-primary" disabled={!valid||busy}>Review return</button></div>
    {confirm&&<div className="confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><div className="confirm-card"><div className="confirm-icon">✓</div><h3 id="confirm-title">Confirm goods return</h3><p>Please verify the quantities before recording this return.</p><div className="confirm-lines">{fields.map(f=><div key={f.key}><span>{f.label}</span><strong>{values[f.key].toLocaleString('en-IN')}</strong></div>)}<div className="confirm-total"><span>Total received</span><strong>{total.toLocaleString('en-IN')}</strong></div><div><span>Balance remaining</span><strong>{balance.toLocaleString('en-IN')}</strong></div></div><div className="form-actions"><button type="button" className="btn btn-secondary" onClick={()=>setConfirm(false)}>Go back</button><button type="button" className="btn btn-primary" disabled={busy} onClick={submit}>{busy?'Saving…':'Confirm return'}</button></div></div></div>}
  </form>;
}
