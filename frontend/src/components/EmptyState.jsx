import { Inbox } from 'lucide-react';

const EmptyState = ({ title = 'Nothing here yet', message = 'Create a record or adjust your filters.' }) => (
  <div className="card grid place-items-center py-12 text-center">
    <div className="rounded-lg bg-slate-100 p-3 text-slate-500">
      <Inbox size={28} />
    </div>
    <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>
  </div>
);

export default EmptyState;
