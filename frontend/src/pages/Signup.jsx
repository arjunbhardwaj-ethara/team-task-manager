import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { SignupForm } from '../components/forms/AuthForms.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Signup = () => {
  const { user, register } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (values) => {
    try {
      setLoading(true);
      await register(values);
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.24),_transparent_34%),linear-gradient(135deg,_#f8fafc,_#eef2ff_45%,_#ecfeff)] px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden lg:block">
          <p className="text-sm font-bold uppercase text-indigo-600">TeamFlow SaaS</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-black leading-tight text-slate-950">Start with the right role and the whole workspace adapts.</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">Admins manage the complete portfolio. Members get a focused view of assigned work and personal progress.</p>
        </div>
        <div className="card mx-auto w-full max-w-md">
          <h2 className="text-2xl font-bold text-slate-950">Create account</h2>
          <p className="mb-6 mt-1 text-sm text-slate-500">Choose Admin or Member access for your workspace.</p>
          <SignupForm onSubmit={onSubmit} loading={loading} />
          <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link className="font-semibold text-indigo-600" to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
