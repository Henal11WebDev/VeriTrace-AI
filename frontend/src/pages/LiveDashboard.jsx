import { ArrowRight, RefreshCw, TrendingUp } from 'lucide-react';
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import { Select } from '../components/FilterPanel';

const RANGES = [['1h', 'Last Hour · 5m intervals'], ['24h', 'Last 24 Hours · 1h intervals'], ['7d', 'Last 7 Days · 1d intervals']];

export default function LiveDashboard({ dash, go }) {
  const { stats, chart, events, range, setRange, refresh, refreshing } = dash;
  const alerts = events.slice(0, 4);
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="Total Events" value={stats.total.toLocaleString()} icon={<TrendingUp size={12} />} sub="+14% vs yesterday" onClick={() => go('logs')} />
        <DashboardCard label="Avg Latency" value={`${stats.lat} ms`} sub="Within SLA threshold" onClick={() => go('logs', { preset: { sortKey: 'latency', dir: 'desc' } })} />
        <DashboardCard label="Token Cost" value={`$${stats.cost.toFixed(2)}`} sub="Est. today (GPT-4o & Gemini)" onClick={() => go('logs', { preset: { sortKey: 'cost', dir: 'desc' } })} />
        <DashboardCard label="Verified Accuracy" value={`${stats.acc}%`} badge="+2.1% verified" sub="" onClick={() => go('logs', { preset: { status: 'HALLUCINATION' } })} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Latency & Token Cost Trend</h2>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50"><RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />Refresh</button>
            <Select value={range} onChange={setRange} options={RANGES} className="w-52" />
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer>
            <ComposedChart data={chart} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
              <defs><linearGradient id="lat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.12} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="2 4" />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis yAxisId="l" domain={[0, 600]} ticks={[0, 200, 400, 600]} tickFormatter={(v) => `${v}ms`} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="r" orientation="right" domain={[0, 1]} ticks={[0, 0.35, 0.65, 1]} tickFormatter={(v) => `$${v.toFixed(2)}`} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v, n) => (n === 'Token Cost ($)' ? `$${v}` : `${v} ms`)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Area yAxisId="l" type="monotone" dataKey="lat" name="Response Latency (ms)" stroke="#2563eb" strokeWidth={2} fill="url(#lat)" dot={false} />
              <Line yAxisId="r" type="monotone" dataKey="cost" name="Token Cost ($)" stroke="#4aa3a8" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex justify-center gap-5 text-[11px] text-slate-600">
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-blue-600" />Response Latency (ms)</span>
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-teal-500" />Token Cost ($)</span>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-sm font-semibold">Recent Flagged Alerts</h2>
          <button onClick={() => go('logs')} className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline">View All Logs <ArrowRight size={14} /></button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-medium uppercase tracking-wide text-slate-500">
              <tr>{['Event ID', 'User Prompt', 'Latency', 'Cost', 'Verification Status', 'Action'].map((h) => <th key={h} className="px-5 py-2.5">{h}</th>)}</tr>
            </thead>
            <tbody>
              {alerts.map((e) => (
                <tr key={e.id} onClick={() => go('inspector', { id: e.id })} className="cursor-pointer border-t border-slate-200 hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium">#{e.id}</td><td className="px-5 py-3">{e.shortPrompt}</td>
                  <td className="px-5 py-3">{e.latency} ms</td><td className="px-5 py-3">${e.cost.toFixed(3)}</td>
                  <td className="px-5 py-3"><StatusBadge status={e.status} /></td>
                  <td className="px-5 py-3 font-medium text-blue-600">Inspect</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
