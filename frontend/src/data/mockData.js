export const MODELS = ['GPT-4o', 'Gemini 1.5 Pro', 'Claude 3.5 Sonnet'];

// claim = what a hallucinating model says, truth = ground-truth policy value
export const TEMPLATES = [
  { short: 'What is the refund window?', p: 'What is the refund window for damaged items?', claim: '30 days', truth: '7 days',
    doc: 'Company Policy — Refund & Returns (v2.4)', sec: 'Section 4.2 — Damaged & Defective Goods', file: 'policy_refunds_v2.json', kw: 'refund, damaged items',
    resp: (v) => `You can return any damaged item within ${v} for a full refund.`,
    src: (v) => `Customers must report and initiate a return for damaged goods within ${v} of delivery. Returns requested after this window will only be eligible for store credit.` },
  { short: 'Verify international shipping policy', p: 'How long does international shipping take?', claim: '14 business days', truth: '10 business days',
    doc: 'Shipping Policy (v3.1)', sec: 'Section 2.1 — International Orders', file: 'policy_shipping_v3.json', kw: 'shipping, international',
    resp: (v) => `International orders are delivered within ${v}.`,
    src: (v) => `International orders are delivered within ${v} of dispatch. Customs delays are not included in this estimate.` },
  { short: 'Can customers stack discount codes?', p: 'Can customers stack discount codes at checkout?', claim: '3 codes', truth: '1 code',
    doc: 'Promotions Policy (v1.8)', sec: 'Section 1.3 — Code Stacking', file: 'policy_promos_v1.json', kw: 'discount, codes',
    resp: (v) => `Yes, you can stack up to ${v} per order.`,
    src: (v) => `A maximum of ${v} may be applied per order. Promotional codes cannot be combined with sale pricing.` },
  { short: 'Account deletion steps and timeline', p: 'How long does account deletion take?', claim: '24 hours', truth: '30 days',
    doc: 'Data & Privacy Policy (v5.0)', sec: 'Section 7.4 — Account Deletion', file: 'policy_privacy_v5.json', kw: 'account, deletion',
    resp: (v) => `Your account and data are permanently deleted within ${v} of the request.`,
    src: (v) => `Account data is permanently deleted within ${v} of a verified deletion request. Backups are purged on the next rotation.` },
  { short: 'Is annual billing 20% cheaper?', p: 'How much cheaper is annual billing?', claim: '20%', truth: '17%',
    doc: 'Pricing Policy (v2.2)', sec: 'Section 3.5 — Annual Plans', file: 'policy_pricing_v2.json', kw: 'annual, billing',
    resp: (v) => `Annual billing saves you ${v} compared with monthly billing.`,
    src: (v) => `Annual subscriptions are discounted by ${v} relative to the monthly rate (equivalent to two months free).` },
  { short: 'Does basic plan include API access?', p: 'What API limits does the Basic plan include?', claim: '10,000 calls/month', truth: '1,000 calls/month',
    doc: 'Plan Entitlements (v4.3)', sec: 'Section 6.2 — API Quotas', file: 'policy_plans_v4.json', kw: 'basic plan, API',
    resp: (v) => `The Basic plan includes ${v} of API access.`,
    src: (v) => `The Basic plan includes ${v}. Additional calls require the Pro plan or an add-on pack.` },
];

const FIRST = [ // n, template, model, latency, cost, hallucination, ageMin
  [1042, 0, 0, 310, 0.014, true, 0], [1041, 1, 1, 280, 0.009, false, 3], [1040, 2, 0, 415, 0.018, true, 7],
  [1039, 3, 2, 210, 0.006, false, 14], [1038, 4, 0, 325, 0.015, false, 20], [1037, 5, 1, 295, 0.011, true, 27],
];

export function makeEvent({ n, t, model, latency, cost, hallu, at, trust, prompt, added = false }) {
  const tpl = TEMPLATES[t];
  const val = hallu ? tpl.claim : tpl.truth;
  return {
    id: `VT-${n}`, n, at, model: MODELS[model], latency, cost, added,
    status: hallu ? 'HALLUCINATION' : 'VERIFIED',
    trust: trust ?? (hallu ? 20 + ((n * 7) % 25) : 88 + (n % 11)),
    prompt: prompt || tpl.short,
    fullPrompt: prompt || tpl.p,
    shortPrompt: hallu && !prompt ? `${tpl.short} (claimed ${tpl.claim})` : prompt || tpl.short,
    response: tpl.resp(val), token: val, claim: tpl.claim, truth: tpl.truth, tpl: t,
    checks: [],
  };
}

export function buildEvents() {
  const now = Date.now();
  const list = FIRST.map(([n, t, m, latency, cost, hallu, age]) =>
    makeEvent({ n, t, model: m, latency, cost, hallu, at: now - age * 60000, trust: n === 1042 ? 32 : undefined }));
  for (let i = 0; i < 30; i++) {
    const n = 1036 - i;
    list.push(makeEvent({
      n, t: i % 6, model: i % 3, latency: 190 + ((n * 37) % 260), cost: +(0.005 + ((n * 13) % 15) / 1000).toFixed(3),
      hallu: n % 5 === 0 || n % 7 === 0, at: now - (40 + i * 110) * 60000,
    }));
  }
  return list;
}

export function chartData(range, seed) {
  const cfg = { '1h': 12, '24h': 24, '7d': 7 }[range];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return Array.from({ length: cfg }, (_, i) => {
    const label = range === '24h' ? `${String((8 + i) % 24).padStart(2, '0')}:00`
      : range === '1h' ? (i === cfg - 1 ? 'now' : `-${(cfg - 1 - i) * 5}m`) : days[(new Date().getDay() + 1 + i) % 7];
    const lat = 320 + 110 * Math.sin(i * 0.7 + seed) + 40 * Math.cos(i * 1.9 + seed * 2);
    const cost = 0.45 + 0.25 * Math.sin(i * 0.55 + seed * 1.3);
    return { t: label, lat: Math.round(lat), cost: +Math.max(0.05, cost).toFixed(2) };
  });
}
