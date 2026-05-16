import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

const schema = yup.object({
  title: yup.string().required('Title is required').max(140),
  description: yup.string().required('Description is required'),
  assignedTo: yup.string().required('Assignee is required'),
  project: yup.string().required('Project is required'),
  status: yup.string().oneOf(['Todo', 'In Progress', 'Completed', 'Overdue']).required(),
  priority: yup.string().oneOf(['Low', 'Medium', 'High']).required(),
  dueDate: yup.string().required('Due date is required')
});

const TaskForm = ({ users = [], projects = [], initialValues, onSubmit, loading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: initialValues?.title || '',
      description: initialValues?.description || '',
      assignedTo: initialValues?.assignedTo?._id || initialValues?.assignedTo || '',
      project: initialValues?.project?._id || initialValues?.project || '',
      status: initialValues?.status || 'Todo',
      priority: initialValues?.priority || 'Medium',
      dueDate: initialValues?.dueDate?.slice(0, 10) || ''
    }
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label className="label">Title</label>
        <input className="field" {...register('title')} />
        {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
      </div>
      <div>
        <label className="label">Description</label>
        <textarea rows="4" className="field" {...register('description')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Project</label>
          <select className="field" {...register('project')}>
            <option value="">Select project</option>
            {projects.map((project) => <option key={project._id} value={project._id}>{project.title}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Assignee</label>
          <select className="field" {...register('assignedTo')}>
            <option value="">Select member</option>
            {users.map((user) => <option key={user._id} value={user._id}>{user.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="field" {...register('status')}>
            <option>Todo</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>Overdue</option>
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="field" {...register('priority')}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
        <div>
          <label className="label">Due date</label>
          <input type="date" className="field" {...register('dueDate')} />
        </div>
      </div>
      {Object.values(errors)[0] && <p className="text-xs text-rose-600">{Object.values(errors)[0].message}</p>}
      <button className="btn-primary w-full" disabled={loading}>{loading ? 'Saving...' : 'Save task'}</button>
    </form>
  );
};

export default TaskForm;
