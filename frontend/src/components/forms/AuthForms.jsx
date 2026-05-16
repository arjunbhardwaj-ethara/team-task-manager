import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

const loginSchema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().required('Password is required')
});

const signupSchema = yup.object({
  name: yup.string().min(2).required('Name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  role: yup.string().oneOf(['Admin', 'Member']).required()
});

export const LoginForm = ({ onSubmit, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(loginSchema) });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label className="label">Email</label>
        <input className="field" type="email" {...register('email')} />
        {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
      </div>
      <div>
        <label className="label">Password</label>
        <input className="field" type="password" {...register('password')} />
        {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
      </div>
      <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
    </form>
  );
};

export const SignupForm = ({ onSubmit, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(signupSchema), defaultValues: { role: 'Member' } });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label className="label">Name</label>
        <input className="field" {...register('name')} />
      </div>
      <div>
        <label className="label">Email</label>
        <input className="field" type="email" {...register('email')} />
      </div>
      <div>
        <label className="label">Password</label>
        <input className="field" type="password" {...register('password')} />
      </div>
      <div>
        <label className="label">Role</label>
        <select className="field" {...register('role')}>
          <option>Member</option>
          <option>Admin</option>
        </select>
      </div>
      {Object.values(errors)[0] && <p className="text-xs text-rose-600">{Object.values(errors)[0].message}</p>}
      <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
    </form>
  );
};
