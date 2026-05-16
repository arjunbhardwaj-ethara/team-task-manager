import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { userService } from '../services/userService.js';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: user?.name || '',
      avatar: user?.avatar || '',
      password: ''
    }
  });

  const onSubmit = async (values) => {
    try {
      setLoading(true);
      const payload = { ...values };
      if (!payload.password) delete payload.password;
      const res = await userService.updateProfile(payload);
      updateUser(res.user);
      reset({ name: res.user.name, avatar: res.user.avatar || '', password: '' });
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Profile update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">Profile</h1>
        <p className="mt-1 text-slate-500">Update your member details and password.</p>
      </div>
      <div className="card">
        <div className="mb-6 flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 text-2xl font-black text-white">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-950">{user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email} - {user?.role}</p>
          </div>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="label">Name</label>
            <input className="field" {...register('name', { required: true, minLength: 2 })} />
          </div>
          <div>
            <label className="label">Avatar URL</label>
            <input className="field" placeholder="https://..." {...register('avatar')} />
          </div>
          <div>
            <label className="label">New password</label>
            <input className="field" type="password" placeholder="Leave blank to keep current password" {...register('password', { minLength: 6 })} />
          </div>
          <button className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save changes'}</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
