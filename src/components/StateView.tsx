import { AlertCircle, LoaderCircle, PackageOpen } from 'lucide-react';
export function Loading() { return <div className="state-view"><LoaderCircle className="spin" size={25}/><strong>Loading your job work data…</strong></div>; }
export function Empty({ message = 'No orders match your filters.' }: { message?: string }) { return <div className="state-view"><PackageOpen size={28}/><strong>{message}</strong><span>Try adjusting your search or filters.</span></div>; }
export function ErrorState({ onRetry, message = 'We could not load the data.' }: { onRetry: () => void; message?: string }) { return <div className="state-view error-state"><AlertCircle size={27}/><strong>{message}</strong><button className="btn btn-secondary" onClick={onRetry}>Try again</button></div>; }
