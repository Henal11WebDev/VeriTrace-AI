export default function DashboardCard({ label, value, sub, badge, icon, onClick }) {
  return (
    <button onClick={onClick} className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
        {badge && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">{badge}</span>}
      </div>
      <div className="mt-1.5 flex min-h-[16px] items-center gap-1 text-[11px] text-slate-500">{icon}{sub}</div>
    </button>
  );
}
