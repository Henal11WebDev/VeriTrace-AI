export default function Hl({ text, token, cls }) {
  const i = text.indexOf(token);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className={`rounded px-1 py-0.5 font-medium ${cls}`}>{token}</mark>{text.slice(i + token.length)}</>;
}
