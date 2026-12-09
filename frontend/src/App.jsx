import { useCallback, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Modal from './components/Modal';
import TestPromptModal from './components/TestPromptModal';
import LiveDashboard from './pages/LiveDashboard';
import EventLog from './pages/EventLog';
import EvidenceInspector from './pages/EvidenceInspector';
import { useDashboard } from './hooks/useDashboard';

const META = {
  dashboard: ['Live Dashboard', 'Real-time AI observability & hallucination detection'],
  logs: ['Event Logs', 'Real-time trace history & independent Non-LLM verification status'],
};

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [selected, setSelected] = useState(null);
  const [preset, setPreset] = useState({});
  const [menu, setMenu] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [live, setLive] = useState(true);
  const dash = useDashboard(live);

  const notify = useCallback((m) => { setToast(m); setTimeout(() => setToast(''), 2500); }, []);
  const go = (p, o = {}) => {
    if (p === 'logs') setPreset(o.preset || {});
    if (o.id) setSelected(o.id);
    setPage(p); setMenu(false); window.scrollTo(0, 0);
  };
  const runTest = (prompt, model) => {
    const ev = dash.addEvent(prompt, model);
    setModal(null); go('inspector', { id: ev.id });
    notify(`${ev.id} verified: ${ev.status.toLowerCase()}`);
  };
  const inspectorId = selected || dash.events.find((e) => e.status === 'HALLUCINATION')?.id;

  return (
    <div className="flex min-h-screen">
      <Sidebar page={page} go={go} open={menu} onClose={() => setMenu(false)} onSettings={() => setModal('settings')} onUser={() => notify('Signed in as Henal Thakker (Admin)')} />
      <div className="min-w-0 flex-1">
        {page !== 'inspector' && <Header title={META[page][0]} subtitle={META[page][1]} live={live} onMenu={() => setMenu(true)} onTest={() => setModal('test')} />}
        {page === 'inspector' && (
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            <button onClick={() => setMenu(true)} className="text-sm font-medium">☰ Menu</button>
            <button onClick={() => setModal('test')} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white">+ Test Prompt</button>
          </div>
        )}
        {page === 'dashboard' && <LiveDashboard dash={dash} go={go} />}
        {page === 'logs' && <EventLog key={JSON.stringify(preset)} events={dash.events} preset={preset} onInspect={(id) => go('inspector', { id })} notify={notify} />}
        {page === 'inspector' && <EvidenceInspector events={dash.events} selectedId={inspectorId} onSelect={setSelected} onBack={() => go('logs')} reverify={dash.reverify} notify={notify} />}
      </div>

      {modal === 'test' && <TestPromptModal onClose={() => setModal(null)} onRun={runTest} />}
      {modal === 'settings' && (
        <Modal title="Settings" onClose={() => setModal(null)}>
          <label className="flex cursor-pointer items-center justify-between py-2 text-sm">
            <span>Live monitoring<span className="block text-xs text-slate-500">Auto-refresh the chart every 15 seconds</span></span>
            <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} className="h-4 w-4 accent-blue-600" />
          </label>
        </Modal>
      )}
      {toast && <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">{toast}</div>}
    </div>
  );
}
