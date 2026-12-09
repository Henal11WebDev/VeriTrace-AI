export const fmt = (t) => {
  const d = new Date(t);
  const tm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const same = d.toDateString() === new Date().toDateString();
  return same ? `Today, ${tm}` : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${tm}`;
};
export const download = (name, text, type = 'text/plain') => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};
