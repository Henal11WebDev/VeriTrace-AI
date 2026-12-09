import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, Download, Loader2, XCircle } from 'lucide-react';
import { SearchBar, Select } from '../components/FilterPanel';
import StatusBadge from '../components/StatusBadge';
import Hl from '../components/Hl';
import { TEMPLATES } from '../data/mockData';
import { download, fmt } from '../utils';

const TABS = [['proof', 'Verification Proof'], ['raw', 'Raw Evidence'], ['audit', 'Audit Trail']];
const Card = ({ title, children }) => <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="mb-3 text-sm font-semibold">{title}</h3>{children}</div>;
const Tag = ({ children }) => <span className="mb-3 inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">{children}</span>;

export default function EvidenceInspector({ events, selectedId, onSelect, onBack, reverify, notify }) {
  const [tab, setTab] = useState('proof');
  const [picker, setPicker] = useState(false);
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState({ num: false, ent: false, full: false });
  const e = events.find((x) => x.id === selectedId) || events[0];
  const tpl = TEMPLATES[e.tpl];
  const bad = e.status === 'HALLUCINATION';
  const list = useMemo(() => events.filter((x) => (f === 'all' || x.status === f) && `${x.id} ${x.prompt}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8), [events, q, f]);
  const hash = `sha256:${(e.n * 2654435761 >>> 0).toString(16)}b42a9…`;
  const proof = { event: e.id, status: e.status, trustScore: e.trust, model: e.model, prompt: e.fullPrompt, response: e.response,
    rules: { numberMatch: { passed: !bad, claimed: e.token, expected: e.truth }, entityGrounding: { passed: true } }, source: { file: tpl.file, hash } };
  const trail = [[e.at, 'Event captured from model gateway'], [e.at + 40, 'Deterministic rule engine executed (2 rules)'], [e.at + 55, bad ? `Flagged as hallucination (trust ${e.trust}%)` : `Verified (trust ${e.trust}%)`], ...e.checks.map((t) => [t, 'Manual re-verification — result unchanged'])];
  const rerun = () => { setBusy(true); setTimeout(() => { reverify(e.id); setBusy(false); notify(`${e.id} re-verified: result unchanged`); }, 1000); };
  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  return (
    <div className="space-y-5 p-4 sm:p-8">
      <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline"><ArrowLeft size={13} />Back to Event Logs</button>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Event #{e.id} — Verification Proof</h1>
          <p className="mt-1 text-xs text-slate-500">Deep inspection of hallucination flag and deterministic grounding analysis</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${bad ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
            {bad ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}{bad ? 'HALLUCINATION FLAGGED' : 'VERIFIED'} (Trust Score: {e.trust}%)</span>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setPicker(!picker)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50">Switch Event</button>
            <button onClick={() => { download(`${e.id}-audit-proof.json`, JSON.stringify(proof, null, 2), 'application/json'); notify('Audit proof exported'); }} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50"><Download size={13} />Export Audit Proof</button>
            <button onClick={rerun} disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60">{busy && <Loader2 size={13} className="animate-spin" />}Re-verify Event</button>
          </div>
        </div>
      </div>

      {picker && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap gap-3"><SearchBar value={q} onChange={setQ} placeholder="Search evidence by ID or prompt..." className="w-full sm:w-72" />
            <Select value={f} onChange={setF} className="w-44" options={[['all', 'Status: All'], ['VERIFIED', 'Status: Verified'], ['HALLUCINATION', 'Status: Hallucination']]} /></div>
          <ul className="divide-y divide-slate-100">
            {list.map((x) => (
              <li key={x.id}><button onClick={() => { onSelect(x.id); setPicker(false); setTab('proof'); }} className={`flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left text-xs hover:bg-slate-50 ${x.id === e.id ? 'bg-blue-50' : ''}`}>
                <span><b>#{x.id}</b> · {x.prompt}</span><StatusBadge status={x.status} /></button></li>
            ))}
            {!list.length && <li className="py-4 text-center text-xs text-slate-500">No evidence matches. Try a different search.</li>}
          </ul>
        </div>
      )}

      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-3 py-2 text-xs font-medium ${tab === k ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{l}</button>)}
      </div>

      {tab === 'proof' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">AI Interaction</h2>
            <Card title="User Prompt"><Tag>USER INPUT</Tag><p className="text-[13px] font-semibold">{e.fullPrompt}</p>
              <div className="mt-3 flex justify-between text-[11px] text-slate-400"><span>{fmt(e.at)}</span><span>{e.model}</span></div></Card>
            <Card title="AI Generated Response"><Tag>GENERATED ANSWER</Tag>
              <p className="text-[13px]"><Hl text={e.response} token={e.token} cls={bad ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'} /></p>
              {bad && <p className="mt-3 flex items-start gap-2 text-[11px] text-amber-700"><AlertTriangle size={14} className="mt-px shrink-0" /><span><b>Mismatch detected:</b> AI generated value ({e.token}) conflicts with ground-truth source policy ({e.truth})</span></p>}</Card>
          </div>
          <div className="space-y-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Non-LLM Verification Proof</h2>
            <Card title="Deterministic Rule Check Results">
              <div className="space-y-3">
                {[['num', 'Number / Policy Match', !bad, bad ? `AI claimed ${e.token}, source policy specifies ${e.truth}` : `AI value matches source policy (${e.truth})`, `Rule: extract numeric/duration tokens from response and compare to source. Compared "${e.token}" against "${e.truth}".`],
                  ['ent', 'Entity Grounding', true, `Keywords matched in policy (${tpl.kw})`, 'Rule: every key entity in the prompt must appear in the retrieved policy section.']].map(([k, name, ok, desc, detail]) => (
                  <div key={k} className={`rounded-lg border p-3 ${ok ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                    <button onClick={() => toggle(k)} className="flex w-full items-start justify-between gap-2 text-left">
                      <span className="flex items-start gap-2.5">{ok ? <CheckCircle2 size={16} className="mt-0.5 text-emerald-600" /> : <XCircle size={16} className="mt-0.5 text-red-600" />}
                        <span><span className="block text-xs font-semibold">{name}: {ok ? 'PASSED' : 'FAILED'}</span><span className="text-[11px] text-slate-500">{desc}</span></span></span>
                      <span className="flex items-center gap-1.5"><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${ok ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{ok ? 'PASSED' : 'FAILED'}</span><ChevronDown size={14} className={open[k] ? 'rotate-180' : ''} /></span>
                    </button>
                    {open[k] && <p className="mt-2 border-t border-black/5 pt-2 text-[11px] text-slate-600">{detail}</p>}
                  </div>))}
              </div>
            </Card>
            <Card title="Ground-Truth Source Document">
              <p className="mb-2 text-[13px] font-semibold">{tpl.doc}</p>
              <div className="rounded-lg bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700">
                {tpl.sec}: <Hl text={tpl.src(e.truth)} token={e.truth} cls="bg-emerald-100 text-emerald-700" />
                {open.full && <p className="mt-2 text-slate-500">Last reviewed by Policy Ops. Superseded versions are archived and excluded from grounding.</p>}
                <p className="mt-3 text-[10px] text-slate-400">Source: {tpl.file} | Hash: {hash}</p>
              </div>
              <button onClick={() => toggle('full')} className="mt-2 text-xs font-medium text-blue-600 hover:underline">{open.full ? 'Show less' : 'Show more'}</button>
            </Card>
          </div>
        </div>
      )}
      {tab === 'raw' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="mb-2 flex justify-end"><button onClick={() => { navigator.clipboard?.writeText(JSON.stringify(proof, null, 2)); notify('Evidence copied'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50">Copy JSON</button></div>
          <pre className="overflow-x-auto rounded-lg bg-slate-50 p-4 text-[11px] text-slate-700">{JSON.stringify(proof, null, 2)}</pre></div>
      )}
      {tab === 'audit' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5"><ol className="space-y-4 border-l border-slate-200 pl-5">
          {trail.map(([t, m], i) => <li key={i} className="relative text-xs"><i className="absolute -left-[26px] top-1 h-2 w-2 rounded-full bg-blue-600" /><div className="font-medium">{m}</div><div className="text-slate-500">{fmt(t)}</div></li>)}</ol></div>
      )}
    </div>
  );
}
