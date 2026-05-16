import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="grid min-h-screen place-items-center bg-slate-100 px-4 text-center">
    <div>
      <p className="text-sm font-bold uppercase text-indigo-600">404</p>
      <h1 className="mt-3 text-4xl font-black text-slate-950">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you are looking for does not exist.</p>
      <Link className="btn-primary mt-6" to="/dashboard">Go to dashboard</Link>
    </div>
  </div>
);

export default NotFound;
