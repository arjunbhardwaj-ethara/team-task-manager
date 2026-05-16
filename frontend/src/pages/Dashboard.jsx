import { BarChart3, CheckCircle2, Clock, FolderKanban, ListChecks, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Loader from '../components/Loader.jsx';
import StatCard from '../components/StatCard.jsx';
import Badge from '../components/Badge.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { dashboardService } from '../services/dashboardService.js';
import { formatDate, statusClass } from '../utils/formatters.js';

const colors = ['#4f46e5', '#0891b2', '#10b981', '#f59e0b', '#e11d48'];

const Dashboard = () => {
  const { data, loading } = useFetch(() => dashboardService.stats(), []);

  if (loading) return <Loader />;
  const cards = data?.cards || {};
  const charts = data?.charts || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">Dashboard</h1>
        <p className="mt-1 text-slate-500">Portfolio health, workload, and recent movement.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total projects" value={cards.totalProjects} icon={FolderKanban} tone="indigo" />
        <StatCard label="Total tasks" value={cards.totalTasks} icon={ListChecks} tone="cyan" />
        <StatCard label="Completed tasks" value={cards.completedTasks} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Pending tasks" value={cards.pendingTasks} icon={Clock} tone="amber" />
        <StatCard label="Overdue tasks" value={cards.overdueTasks} icon={BarChart3} tone="rose" />
        <StatCard label="Team members" value={cards.teamMembers} icon={Users} tone="slate" />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-slate-950">Monthly throughput</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthly || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="tasks" stroke="#4f46e5" strokeWidth={3} />
                <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-slate-950">Status mix</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.status || []} dataKey="value" nameKey="name" outerRadius={90} label>
                  {(charts.status || []).map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-slate-950">Priority load</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.priority || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#0891b2" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-slate-950">Recent activity</h2>
          <div className="space-y-3">
            {(data?.recentActivity || []).map((item) => (
              <div key={`${item.type}-${item.id}`} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <Badge className={statusClass(item.status)}>{item.status}</Badge>
                </div>
                <p className="mt-1 text-xs capitalize text-slate-500">{item.type} updated {formatDate(item.updatedAt)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
