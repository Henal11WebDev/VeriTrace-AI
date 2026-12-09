import { Menu, Plus } from 'lucide-react';
export default function Header({ title, subtitle, live, onMenu, onTest }) {
  return (
    <header className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
      <div className="flex items-start gap-3">
        <button onClick={onMenu} className="mt-1 md:hidden" aria-label="Open menu"><Menu size={20} /></button>
        <div><h1 className="text-xl font-semibold leading-tight">{title}</h1><p className="mt-0.5 text-xs text-slate-500">{subtitle}</p></div>
      </div>
      <div className="flex items-center gap-3">
        <span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${live ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-500' : 'bg-slate-400'}`} />{live ? 'Live Monitoring' : 'Monitoring paused'}
        </span>
        <button onClick={onTest} className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-blue-700"><Plus size={15} />Test Prompt</button>
      </div>
    </header>
  );
}
