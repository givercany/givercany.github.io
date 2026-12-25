// 배우다스피치 면접 코치: 웹 주소에서 AI 피드백을 받게 해 주는 작은 서버
// - 비밀 열쇠는 이 파일에 없어요. 넷리파이가 실행할 때 넣어 줘요.
// - 답 글은 저장하거나 기록에 남기지 않아요. 횟수만 세요.
import { getStore } from '@netlify/blobs';

export const LIMIT = { person: 10, day: 36, chars: 9000 };
const MODEL = 'claude-haiku-5-5';
const PASS = ['249ziq7062e'];
const SITES = ['https://givercany.github.io'];
const mem = new Map();

const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
// 전화번호, 전자우편, 주민등록번호 모양은 보내기 전에 지워요
export const clean = t => t
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[지움]')
  .replace(/\d{6}\s?-\s?[1-8]\d{6}/g, '[지움]')
  .replace(/01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}/g, '[지움]');

async function count(key, add) {
  try {
    const s = getStore({ name: 'count', consistency: 'strong' });
    const n = Number(await s.get(key)) || 0;
    if (add) await s.set(key, String(n + 1));
    return n;
  } catch {
    const n = mem.get(key) || 0;
    if (add) mem.set(key, n + 1);
    return n;
  }
}

export default async req => {
  const from = req.headers.get('origin') || '';
  const head = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'origin' };
  if (SITES.includes(from)) head['access-control-allow-origin'] = from;
  const out = (status, body) => new Response(JSON.stringify(body), { status, headers: head });

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...head, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
  const url = process.env.ANTHROPIC_BASE_URL, key = process.env.ANTHROPIC_API_KEY;
  if (req.method === 'GET') return out(200, { ok: true, ready: !!(url && key) });
  if (req.method !== 'POST' || !SITES.includes(from)) return out(403, { e: 'no' });

  let b;
  try { b = await req.json(); } catch { return out(400, { e: 'form' }); }
  const p = typeof b?.p === 'string' ? b.p : '', u = String(b?.u || '');
  if (!PASS.includes(b?.c)) return out(403, { e: 'code' });
  if (!/^[a-z0-9]{8,24}$/.test(u) || !p.startsWith('너는 한국어 면접') || p.length > LIMIT.chars) return out(400, { e: 'form' });
  if (!url || !key) return out(503, { e: 'ready' });

  const d = today();
  if (await count(`${d}/all`) >= LIMIT.day || await count(`${d}/${u}`) >= LIMIT.person) return out(429, { e: 'day' });
  await count(`${d}/all`, 1);
  await count(`${d}/${u}`, 1);

  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/v1/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 3000, output_config: { effort: 'low' }, messages: [{ role: 'user', content: clean(p) }] }),
      signal: AbortSignal.timeout(45000),
    });
    if (!r.ok) { console.log('ai', r.status); return out(r.status === 429 ? 429 : 502, { e: r.status === 429 ? 'busy' : 'ai' }); }
    const j = await r.json();
    const text = (j.content || []).filter(x => x.type === 'text').map(x => x.text).join('');
    return text ? out(200, { text }) : out(502, { e: 'empty' });
  } catch (e) {
    console.log('ai', e?.name);
    return out(504, { e: 'slow' });
  }
};
export const config = { path: '/ai' };
