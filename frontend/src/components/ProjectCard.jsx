import { Link } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import Badge from './Badge.jsx';
import { formatDate, statusClass } from '../utils/formatters.js';

const ProjectCard = ({ project, actions }) => (
  <div className="card transition hover:-translate-y-0.5 hover:shadow-xl">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <Link to={`/projects/${project._id}`} className="text-lg font-bold text-slate-950 hover:text-indigo-600">
          {project.title}
        </Link>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500">{project.description}</p>
      </div>
      <Badge className={statusClass(project.status)}>{project.status}</Badge>
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-500">
      <span className="inline-flex items-center gap-1.5"><CalendarDays size={16} /> {formatDate(project.dueDate)}</span>
      <span className="inline-flex items-center gap-1.5"><Users size={16} /> {project.members?.length || 0}</span>
    </div>
    {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export default ProjectCard;
