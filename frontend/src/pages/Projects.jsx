import { useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/Modal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Skeleton from '../components/Skeleton.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import ProjectForm from '../components/forms/ProjectForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { projectService } from '../services/projectService.js';
import { userService } from '../services/userService.js';

const Projects = () => {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, project: null });
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [projectRes, userRes] = await Promise.all([
        projectService.list({ ...filters, limit: 50 }),
        isAdmin ? userService.list({ limit: 100 }) : Promise.resolve({ data: [] })
      ]);
      setProjects(projectRes.data);
      setUsers(userRes.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = setTimeout(load, 250);
    return () => clearTimeout(id);
  }, [filters.search, filters.status]);

  const saveProject = async (values) => {
    try {
      if (modal.project) await projectService.update(modal.project._id, values);
      else await projectService.create(values);
      toast.success('Project saved');
      setModal({ open: false, project: null });
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save project');
    }
  };

  const deleteProject = async () => {
    await projectService.remove(confirm._id);
    toast.success('Project deleted');
    setConfirm(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950">Projects</h1>
          <p className="mt-1 text-slate-500">Search, filter, and manage delivery streams.</p>
        </div>
        {isAdmin && <button className="btn-primary" onClick={() => setModal({ open: true, project: null })}><Plus size={18} /> New project</button>}
      </div>
      <div className="card grid gap-3 sm:grid-cols-[1fr_180px]">
        <input className="field" placeholder="Search projects..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select className="field" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Completed</option>
          <option>On Hold</option>
        </select>
      </div>
      {loading ? <Skeleton rows={4} /> : projects.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              actions={isAdmin && (
                <>
                  <button className="btn-secondary" onClick={() => setModal({ open: true, project })}><Edit size={16} /> Edit</button>
                  <button className="rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50" onClick={() => setConfirm(project)}><Trash2 size={16} className="inline" /> Delete</button>
                </>
              )}
            />
          ))}
        </div>
      ) : <EmptyState title="No projects found" message="Create a project or loosen the current filters." />}
      <Modal open={modal.open} title={modal.project ? 'Edit project' : 'Create project'} onClose={() => setModal({ open: false, project: null })}>
        <ProjectForm users={users} initialValues={modal.project} onSubmit={saveProject} />
      </Modal>
      <ConfirmModal open={Boolean(confirm)} title="Delete project" message="This removes the project and all related tasks." onCancel={() => setConfirm(null)} onConfirm={deleteProject} />
    </div>
  );
};

export default Projects;
