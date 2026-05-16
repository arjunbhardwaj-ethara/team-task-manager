export const formatDate = (date) => (date ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date)) : 'No date');

export const isOverdue = (date, status) => status !== 'Completed' && date && new Date(date) < new Date();

export const statusClass = (status) => {
  const map = {
    Active: 'bg-emerald-100 text-emerald-700',
    Completed: 'bg-indigo-100 text-indigo-700',
    'On Hold': 'bg-amber-100 text-amber-700',
    Todo: 'bg-slate-100 text-slate-700',
    'In Progress': 'bg-sky-100 text-sky-700',
    Overdue: 'bg-rose-100 text-rose-700'
  };
  return map[status] || 'bg-slate-100 text-slate-700';
};

export const priorityClass = (priority) => {
  const map = {
    Low: 'bg-emerald-100 text-emerald-700',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-rose-100 text-rose-700'
  };
  return map[priority] || 'bg-slate-100 text-slate-700';
};
