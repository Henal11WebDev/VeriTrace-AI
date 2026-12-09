export default function StatusBadge({ status }) {
  const h = status === 'HALLUCINATION';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${h ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${h ? 'bg-red-500' : 'bg-emerald-500'}`} />
      {status}
    </span>
  );
}
