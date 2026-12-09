import { BarChart3, List, Search, Settings, UserCircle2, X } from 'lucide-react';
const NAV = [['dashboard', 'Live Dashboard', BarChart3], ['logs', 'Event Logs', List], ['inspector', 'Evidence Inspector', Search]];
export default function Sidebar({ page, go, open, onClose, onSettings, onUser }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 md:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-56 flex-col border-r border-slate-200 bg-white transition-transform md:sticky md:top-0 md:h-screen md:w-[197px] md:shrink-0 md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">V</div>
            <div><div className="text-sm font-semibold leading-tight">VeriTrace AI</div><div className="text-[10px] text-slate-500">by NAKSH' Labs</div></div>
          </div>
          <button onClick={onClose} className="md:hidden" aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="mt-2 flex-1 space-y-1 px-3">
          {NAV.map(([id, label, Icon]) => (
            <button key={id} onClick={() => go(id)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${page === id ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Icon size={16} />{label}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-slate-200 p-3">
          <button onClick={onSettings} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-slate-600 hover:bg-slate-50"><Settings size={16} />Settings</button>
          <button onClick={onUser} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-slate-600 hover:bg-slate-50"><UserCircle2 size={16} className="shrink-0" />Henal Thakker (Admin)</button>
        </div>
      </aside>
    </>
  );
}
