import { useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/Modal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Skeleton from '../components/Skeleton.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/forms/TaskForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { projectService } from '../services/projectService.js';
import { taskService } from '../services/taskService.js';
import { userService } from '../services/userService.js';

const Tasks = () => {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, task: null });
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [taskRes, projectRes, userRes] = await Promise.all([
        taskService.list({ ...filters, limit: 50 }),
        projectService.list({ limit: 100 }),
        isAdmin ? userService.list({ limit: 100 }) : Promise.resolve({ data: [] })
      ]);
      setTasks(taskRes.data);
      setProjects(projectRes.data || []);
      setUsers(userRes.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = setTimeout(load, 250);
    return () => clearTimeout(id);
  }, [filters.search, filters.status, filters.priority]);

  const saveTask = async (values) => {
    try {
      if (modal.task) await taskService.update(modal.task._id, values);
      else await taskService.create(values);
      toast.success('Task saved');
      setModal({ open: false, task: null });
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save task');
    }
  };

  const quickStatus = async (task, status) => {
    await taskService.update(task._id, { status });
    toast.success('Task status updated');
    load();
  };

  const deleteTask = async () => {
    await taskService.remove(confirm._id);
    toast.success('Task deleted');
    setConfirm(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950">Tasks</h1>
          <p className="mt-1 text-slate-500">Track assignments, priority, comments, and due dates.</p>
        </div>
        {isAdmin && <button className="btn-primary" onClick={() => setModal({ open: true, task: null })}><Plus size={18} /> New task</button>}
      </div>
      <div className="card grid gap-3 md:grid-cols-3">
        <input className="field" placeholder="Search tasks..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select className="field" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          <option>Todo</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>Overdue</option>
        </select>
        <select className="field" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>
      {loading ? <Skeleton rows={4} /> : tasks.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              actions={
                <>
                  <select className="field max-w-44" value={task.status} onChange={(e) => quickStatus(task, e.target.value)}>
                    <option>Todo</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>Overdue</option>
                  </select>
                  {isAdmin && <button className="btn-secondary" onClick={() => setModal({ open: true, task })}><Edit size={16} /> Edit</button>}
                  {isAdmin && <button className="rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50" onClick={() => setConfirm(task)}><Trash2 size={16} className="inline" /> Delete</button>}
                </>
              }
            />
          ))}
        </div>
      ) : <EmptyState title="No tasks found" message="Create a task or refine the filters." />}
      <Modal open={modal.open} title={modal.task ? 'Edit task' : 'Create task'} onClose={() => setModal({ open: false, task: null })}>
        <TaskForm users={users} projects={projects} initialValues={modal.task} onSubmit={saveTask} />
      </Modal>
      <ConfirmModal open={Boolean(confirm)} title="Delete task" message="This task will be permanently removed." onCancel={() => setConfirm(null)} onConfirm={deleteTask} />
    </div>
  );
};

export default Tasks;
