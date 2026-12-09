import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, Download } from 'lucide-react';
import { SearchBar, Select } from '../components/FilterPanel';
import StatusBadge from '../components/StatusBadge';
import { MODELS } from '../data/mockData';
import { download, fmt } from '../utils';

const COLS = [['n', 'Event ID'], ['at', 'Timestamp'], ['model', 'Model'], ['prompt', 'User Prompt'], ['latency', 'Latency'], ['cost', 'Cost'], ['status', 'Verification Status']];
const WINDOWS = { '1h': 3600e3, '24h': 864e5, '7d': 6048e5, all: Infinity };

export default function EventLog({ events, preset, onInspect, notify }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(preset.status || 'all');
  const [model, setModel] = useState('all');
  const [win, setWin] = useState('24h');
  const [sort, setSort] = useState({ key: preset.sortKey || 'at', dir: preset.dir || 'desc' });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(6);

  const rows = useMemo(() => {
    const now = Date.now(); const s = q.toLowerCase();
    const out = events.filter((e) => (status === 'all' || e.status === status) && (model === 'all' || e.model === model)
      && now - e.at <= WINDOWS[win] && (!s || `${e.id} ${e.prompt} ${e.model}`.toLowerCase().includes(s)));
    out.sort((a, b) => { const x = a[sort.key], y = b[sort.key]; const r = typeof x === 'string' ? x.localeCompare(y) : x - y; return sort.dir === 'asc' ? r : -r; });
    return out;
  }, [events, q, status, model, win, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages);
  const view = rows.slice((cur - 1) * size, cur * size);
  const reset = (fn) => (v) => { fn(v); setPage(1); };
  const toggle = (key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));
  const exportCsv = () => {
    const csv = ['id,timestamp,model,prompt,latency_ms,cost_usd,status', ...rows.map((e) => [e.id, new Date(e.at).toISOString(), e.model, `"${e.prompt}"`, e.latency, e.cost, e.status].join(','))].join('\n');
    download('veritrace-events.csv', csv, 'text/csv'); notify(`Exported ${rows.length} events`);
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <SearchBar value={q} onChange={reset(setQ)} placeholder="Search prompts, event IDs, or models..." className="w-full sm:w-72" />
        <Select value={status} onChange={reset(setStatus)} className="w-40" options={[['all', 'Status: All Events'], ['VERIFIED', 'Status: Verified'], ['HALLUCINATION', 'Status: Hallucination']]} />
        <Select value={model} onChange={reset(setModel)} className="w-44" options={[['all', 'Model: All Models'], ...MODELS.map((m) => [m, `Model: ${m}`])]} />
        <Select value={win} onChange={reset(setWin)} className="w-44" options={[['1h', 'Time: Last Hour'], ['24h', 'Time: Last 24 Hours'], ['7d', 'Time: Last 7 Days'], ['all', 'Time: All Time']]} />
        <button onClick={exportCsv} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50 sm:ml-auto"><Download size={14} />Export CSV</button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="bg-slate-50 text-[11px] font-medium uppercase tracking-wide text-slate-500">
              <tr>
                {COLS.map(([k, l]) => (
                  <th key={k} className="px-5 py-3"><button onClick={() => toggle(k)} className="flex items-center gap-1 uppercase hover:text-slate-800">{l}
                    {sort.key === k ? (sort.dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : <ChevronsUpDown size={12} className="opacity-40" />}</button></th>
                ))}
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {view.map((e) => (
                <tr key={e.id} onClick={() => onInspect(e.id)} className="cursor-pointer border-t border-slate-200 hover:bg-slate-50">
                  <td className="px-5 py-4">#{e.id}</td><td className="px-5 py-4">{fmt(e.at)}</td><td className="px-5 py-4">{e.model}</td>
                  <td className="px-5 py-4">{e.prompt}</td><td className="px-5 py-4">{e.latency} ms</td><td className="px-5 py-4">${e.cost.toFixed(3)}</td>
                  <td className="px-5 py-4"><StatusBadge status={e.status} /></td>
                  <td className="px-5 py-4"><button onClick={(ev) => { ev.stopPropagation(); onInspect(e.id); }} className="font-medium text-blue-600 hover:underline">Inspect</button></td>
                </tr>
              ))}
              {!view.length && <tr><td colSpan={8} className="px-5 py-10 text-center text-slate-500">No events match these filters. Clear the search or widen the time range.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          <span>Showing {rows.length ? (cur - 1) * size + 1 : 0}–{Math.min(cur * size, rows.length)} of {rows.length} events</span>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={String(size)} onChange={(v) => { setSize(Number(v)); setPage(1); }} className="w-24" options={[['6', '6 rows'], ['10', '10 rows'], ['20', '20 rows']]} />
            <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="h-8 rounded-lg border border-slate-200 px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">Previous</button>
            {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, cur - 3), Math.max(0, cur - 3) + 5).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`h-8 w-8 rounded-lg border font-medium ${p === cur ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{p}</button>
            ))}
            <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="h-8 rounded-lg border border-slate-200 px-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
