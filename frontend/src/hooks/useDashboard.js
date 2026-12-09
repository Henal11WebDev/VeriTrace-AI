import { useState, useMemo, useEffect, useCallback } from 'react';
import { buildEvents, chartData, makeEvent, TEMPLATES } from '../data/mockData';

export function useDashboard(live) {
  const [events, setEvents] = useState(buildEvents);
  const [range, setRange] = useState('24h');
  const [tick, setTick] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => { setTick((t) => t + 1); setRefreshing(false); }, 600);
  }, []);
  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(id);
  }, [live]);

  // Frontend simulation of the backend: matches a prompt to a policy template and runs the rule check.
  const addEvent = useCallback((prompt, model) => {
    const lower = prompt.toLowerCase();
    const idx = TEMPLATES.findIndex((t) => t.kw.split(', ').some((k) => lower.includes(k.split(' ')[0].toLowerCase())));
    const n = Math.max(...events.map((e) => e.n)) + 1;
    const created = makeEvent({ n, t: idx >= 0 ? idx : n % TEMPLATES.length, model, latency: 200 + Math.floor(Math.random() * 250),
      cost: +(0.005 + Math.random() * 0.015).toFixed(3), hallu: Math.random() < 0.5, at: Date.now(), prompt, added: true });
    setEvents((es) => [created, ...es]);
    return created;
  }, [events]);
  const reverify = useCallback((id) => setEvents((es) => es.map((e) => (e.id === id ? { ...e, checks: [...e.checks, Date.now()] } : e))), []);

  const stats = useMemo(() => {
    const added = events.filter((e) => e.added);
    const total = 1248 + added.length;
    const verified = Math.round(1248 * 0.914) + added.filter((e) => e.status === 'VERIFIED').length;
    const lat = Math.round((310 * 1248 + added.reduce((s, e) => s + e.latency, 0)) / total) + (tick % 3) - 1;
    return { total, lat, cost: 4.82 + added.reduce((s, e) => s + e.cost, 0), acc: ((verified / total) * 100).toFixed(1) };
  }, [events, tick]);
  const chart = useMemo(() => chartData(range, tick), [range, tick]);

  return { events, stats, chart, range, setRange, refresh, refreshing, addEvent, reverify };
}
