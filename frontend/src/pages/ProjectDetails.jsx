import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Users } from 'lucide-react';
import Loader from '../components/Loader.jsx';
import TaskCard from '../components/TaskCard.jsx';
import Badge from '../components/Badge.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { projectService } from '../services/projectService.js';
import { formatDate, statusClass } from '../utils/formatters.js';

const ProjectDetails = () => {
  const { id } = useParams();
  const { data, loading } = useFetch(() => projectService.get(id), [id]);

  if (loading) return <Loader />;
  const { project, tasks } = data || {};

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600"><ArrowLeft size={16} /> Back to projects</Link>
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-950">{project?.title}</h1>
            <p className="mt-2 max-w-3xl text-slate-600">{project?.description}</p>
          </div>
          <Badge className={statusClass(project?.status)}>{project?.status}</Badge>
        </div>
        <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-500">
          <span className="inline-flex items-center gap-2"><CalendarDays size={17} /> Due {formatDate(project?.dueDate)}</span>
          <span className="inline-flex items-center gap-2"><Users size={17} /> {project?.members?.length || 0} members</span>
        </div>
      </div>
      <div>
        <h2 className="mb-4 text-xl font-bold text-slate-950">Project tasks</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {(tasks || []).map((task) => <TaskCard key={task._id} task={task} />)}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
