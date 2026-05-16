import { CalendarDays, MessageSquare } from 'lucide-react';
import Badge from './Badge.jsx';
import { formatDate, isOverdue, priorityClass, statusClass } from '../utils/formatters.js';

const TaskCard = ({ task, actions }) => {
  const overdue = isOverdue(task.dueDate, task.status);
  return (
    <div className={`card transition hover:-translate-y-0.5 hover:shadow-xl ${overdue ? 'border-rose-200' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-950">{task.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-slate-500">{task.description}</p>
        </div>
        <div className="flex gap-2">
          <Badge className={statusClass(overdue ? 'Overdue' : task.status)}>{overdue ? 'Overdue' : task.status}</Badge>
          <Badge className={priorityClass(task.priority)}>{task.priority}</Badge>
        </div>
      </div>
      <div className="mt-5 grid gap-2 text-sm text-slate-500 sm:grid-cols-2">
        <span>Assigned: <b className="text-slate-700">{task.assignedTo?.name || 'Unassigned'}</b></span>
        <span>Project: <b className="text-slate-700">{task.project?.title || 'No project'}</b></span>
        <span className="inline-flex items-center gap-1.5"><CalendarDays size={16} /> {formatDate(task.dueDate)}</span>
        <span className="inline-flex items-center gap-1.5"><MessageSquare size={16} /> {task.comments?.length || 0} comments</span>
      </div>
      {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
};

export default TaskCard;
