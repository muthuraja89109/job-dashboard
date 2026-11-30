import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Order, OrderStatus } from '../types/order';
import { isOverdue } from '../utils/reconciliation';
import StatusBadge from './StatusBadge';
type Props = { orders: Order[]; onOpen: (id: string) => void };
export default function OrdersTable({ orders, onOpen }: Props) {
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('All'); const [sub, setSub] = useState('All'); const [overdue, setOverdue] = useState(false);
  const [sort, setSort] = useState<'expectedReturnDate' | 'id' | 'totalQty'>('expectedReturnDate'); const [direction, setDirection] = useState<'asc'|'desc'>('asc'); const [page, setPage] = useState(1);
  const filtered = useMemo(() => orders.filter(o => `${o.id} ${o.item} ${o.subcontractor} ${o.process}`.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || o.status === status) && (sub === 'All' || o.subcontractor === sub) && (!overdue || isOverdue(o))).sort((a,b) => {
    const av = a[sort], bv = b[sort]; const cmp = typeof av === 'number' && typeof bv === 'number' ? av-bv : String(av).localeCompare(String(bv)); return direction === 'asc' ? cmp : -cmp;
  }), [orders, search, status, sub, overdue, sort, direction]);
  const pages = Math.max(1, Math.ceil(filtered.length / 5)); const visible = filtered.slice((page-1)*5, page*5);
  const uniqueSubs = [...new Set(orders.map(o => o.subcontractor))];
  const changeSort = (key: typeof sort) => { if (sort === key) setDirection(direction === 'asc' ? 'desc' : 'asc'); else { setSort(key); setDirection('asc'); } };
  const SortIcon = ({ field }: { field: typeof sort }) => sort !== field ? <ArrowUpDown size={13}/> : direction === 'asc' ? <ArrowUp size={13}/> : <ArrowDown size={13}/>;
  return <section className="panel table-panel">
    <div className="panel-heading"><div><h2>Job work orders</h2><p>Track dispatches, returns and outstanding quantities</p></div><span className="count-pill">{filtered.length} orders</span></div>
    <div className="filters">
      <label className="search-box"><Search size={16}/><input aria-label="Search orders" placeholder="Search order, item or vendor…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></label>
      <select aria-label="Filter by status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option>All</option>{(['Open','Partially Dispatched','In Process','Partially Returned','Closed'] as OrderStatus[]).map(s=><option key={s}>{s}</option>)}</select>
      <select aria-label="Filter by subcontractor" value={sub} onChange={e=>{setSub(e.target.value);setPage(1)}}><option>All</option>{uniqueSubs.map(s=><option key={s}>{s}</option>)}</select>
      <label className="check-filter"><input type="checkbox" checked={overdue} onChange={e=>{setOverdue(e.target.checked);setPage(1)}}/> Overdue only</label>
    </div>
    {visible.length === 0 ? <div className="table-empty">No matching orders. Clear a filter or try another search.</div> : <div className="table-wrap"><table><thead><tr><th><button onClick={()=>changeSort('id')} className="sort-button">ORDER ID <SortIcon field="id"/></button></th><th>ITEM / PROCESS</th><th>SUBCONTRACTOR</th><th><button onClick={()=>changeSort('totalQty')} className="sort-button">TOTAL QTY <SortIcon field="totalQty"/></button></th><th>AT VENDOR</th><th><button onClick={()=>changeSort('expectedReturnDate')} className="sort-button">DUE DATE <SortIcon field="expectedReturnDate"/></button></th><th>STATUS</th><th></th></tr></thead><tbody>{visible.map(o=>{const late=isOverdue(o);const atVendor=o.dispatchedQty-o.acceptedQty-o.rejectedQty-o.reworkQty-o.scrapQty;return <tr key={o.id} className={late?'overdue-row':''}><td><button className="link-button" onClick={()=>onOpen(o.id)}>{o.id}</button>{late&&<div className="overdue-tag">OVERDUE</div>}</td><td><strong>{o.item}</strong><small>{o.process}</small></td><td>{o.subcontractor}</td><td>{o.totalQty.toLocaleString('en-IN')}</td><td>{atVendor.toLocaleString('en-IN')}</td><td><span className={late?'late-date':''}>{new Date(o.expectedReturnDate+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span></td><td><StatusBadge status={o.status}/></td><td><button className="view-button" onClick={()=>onOpen(o.id)}>View <span aria-hidden="true">→</span></button></td></tr>})}</tbody></table></div>}
    <div className="table-footer"><span>Showing {filtered.length ? (page-1)*5+1 : 0}–{Math.min(page*5,filtered.length)} of {filtered.length}</span><div><button aria-label="Previous page" disabled={page===1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={16}/></button><span>Page {page} of {pages}</span><button aria-label="Next page" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={16}/></button></div></div>
  </section>;
}
