import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { LoginForm } from '../components/forms/AuthForms.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const AuthShell = ({ title, subtitle, children }) => (
  <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.24),_transparent_34%),linear-gradient(135deg,_#f8fafc,_#eef2ff_45%,_#ecfeff)] px-4 py-10">
    <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <motion.div initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:block">
        <p className="text-sm font-bold uppercase text-indigo-600">TeamFlow SaaS</p>
        <h1 className="mt-4 max-w-2xl text-5xl font-black leading-tight text-slate-950">Plan projects, assign tasks, and keep delivery moving.</h1>
        <p className="mt-5 max-w-xl text-lg text-slate-600">A clean operations workspace for admins and members with live dashboards, role-aware workflows, and deadline visibility.</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto w-full max-w-md">
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
        {children}
      </motion.div>
    </div>
  </div>
);

const Login = () => {
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (values) => {
    try {
      setLoading(true);
      await login(values);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue managing your workspace.">
      <LoginForm onSubmit={onSubmit} loading={loading} />
      <p className="mt-5 text-center text-sm text-slate-500">New here? <Link className="font-semibold text-indigo-600" to="/signup">Create an account</Link></p>
    </AuthShell>
  );
};

export default Login;
