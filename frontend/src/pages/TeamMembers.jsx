import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loader from '../components/Loader.jsx';
import Table from '../components/Table.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { userService } from '../services/userService.js';

const TeamMembers = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await userService.list({ search, role, limit: 100 });
      setUsers(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    const id = setTimeout(load, 250);
    return () => clearTimeout(id);
  }, [search, role, isAdmin]);

  const columns = [
    { key: 'name', label: 'Name', render: (row) => <div className="font-semibold text-slate-900">{row.name}<p className="text-xs font-normal text-slate-500">{row.email}</p></div> },
    { key: 'role', label: 'Role', render: (row) => <Badge className={row.role === 'Admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-cyan-100 text-cyan-700'}>{row.role}</Badge> },
    { key: 'createdAt', label: 'Joined', render: (row) => new Date(row.createdAt).toLocaleDateString() }
  ];

  return (
    <div className="space-y-6">
      {!isAdmin ? (
        <div className="card">
          <h1 className="text-2xl font-black text-slate-950">Access restricted</h1>
          <p className="mt-2 text-slate-500">Only admins can view and manage the team directory.</p>
        </div>
      ) : null}
      {isAdmin && (
        <>
      <div>
        <h1 className="text-3xl font-black text-slate-950">Team Members</h1>
        <p className="mt-1 text-slate-500">Admin view of people in the workspace.</p>
      </div>
      <div className="card grid gap-3 sm:grid-cols-[1fr_180px]">
        <input className="field" placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="field" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option>Admin</option>
          <option>Member</option>
        </select>
      </div>
      {loading ? <Loader /> : users.length ? <Table columns={columns} rows={users} /> : <EmptyState title="No members found" />}
        </>
      )}
    </div>
  );
};

export default TeamMembers;
