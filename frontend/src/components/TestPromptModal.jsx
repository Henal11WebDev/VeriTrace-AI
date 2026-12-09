import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from './Modal';
import { Select } from './FilterPanel';
import { MODELS } from '../data/mockData';

export default function TestPromptModal({ onClose, onRun }) {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('0');
  const [busy, setBusy] = useState(false);
  const run = () => { setBusy(true); setTimeout(() => onRun(prompt.trim(), Number(model)), 900); };
  return (
    <Modal title="Test a prompt" onClose={onClose}>
      <p className="mb-3 text-xs text-slate-500">Simulated in the browser: the response is checked against the mock policy documents by deterministic rules (no second LLM).</p>
      <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} placeholder="e.g. What is the refund window for damaged items?"
        className="w-full rounded-lg border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
      <Select className="mt-3" value={model} onChange={setModel} options={MODELS.map((m, i) => [String(i), m])} />
      <div className="mt-4 flex justify-end gap-2">
        <button onClick={onClose} className="rounded-lg border border-slate-200 px-3.5 py-2 text-[13px] font-medium hover:bg-slate-50">Cancel</button>
        <button onClick={run} disabled={!prompt.trim() || busy} className="flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {busy && <Loader2 size={14} className="animate-spin" />}Run verification
        </button>
      </div>
    </Modal>
  );
}
