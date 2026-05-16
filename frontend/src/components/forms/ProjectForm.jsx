import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

const schema = yup.object({
  title: yup.string().required('Title is required').max(120),
  description: yup.string().required('Description is required'),
  status: yup.string().oneOf(['Active', 'Completed', 'On Hold']).required(),
  dueDate: yup.string().required('Due date is required'),
  members: yup.array().default([])
});

const ProjectForm = ({ users = [], initialValues, onSubmit, loading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: initialValues?.title || '',
      description: initialValues?.description || '',
      status: initialValues?.status || 'Active',
      dueDate: initialValues?.dueDate?.slice(0, 10) || '',
      members: initialValues?.members?.map((member) => member._id || member) || []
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
        {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Status</label>
          <select className="field" {...register('status')}>
            <option>Active</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>
        </div>
        <div>
          <label className="label">Due date</label>
          <input type="date" className="field" {...register('dueDate')} />
        </div>
      </div>
      <div>
        <label className="label">Team members</label>
        <select multiple className="field min-h-32" {...register('members')}>
          {users.map((user) => (
            <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
          ))}
        </select>
      </div>
      <button className="btn-primary w-full" disabled={loading}>{loading ? 'Saving...' : 'Save project'}</button>
    </form>
  );
};

export default ProjectForm;
