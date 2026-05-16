const StatCard = ({ label, value, icon: Icon, tone = 'indigo' }) => {
  const tones = {
    indigo: 'bg-indigo-600',
    cyan: 'bg-cyan-600',
    emerald: 'bg-emerald-600',
    amber: 'bg-amber-500',
    rose: 'bg-rose-600',
    slate: 'bg-slate-800'
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value ?? 0}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-lg text-white ${tones[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
