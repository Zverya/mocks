// Cloudflare Pages Function — shared comments backend.
// Each comment is its own KV key (e.g. `c:abc123`) so concurrent writes
// touch different keys and never race, even on eventually-consistent reads.
//
// Setup (one-time, in the Cloudflare dashboard):
//   1. Workers & Pages → KV → Create namespace `COMMENTS`.
//   2. Pages project → Settings → Functions → KV namespace bindings:
//      add variable `COMMENTS_KV` bound to the `COMMENTS` namespace.
//
// Endpoints (all at /api/comments — file path determines the route):
//   GET                                  → aggregate map { threadId: [c, …] }
//   POST   { targetId, author, text }    → returns the created comment {…, id}
//   PATCH  { id }                        → toggles done flag, returns comment
//   DELETE { id }                        → removes comment, returns { id }

const PREFIX = 'c:';

function newId() {
  return PREFIX + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

async function listAll(kv) {
  // List all comment keys with the prefix, then fetch each in parallel.
  // For a review prototype this is fine; if you need scale, page the list
  // and consider an indexed store (D1).
  const out = {};
  let cursor = undefined;
  const keys = [];
  do {
    const page = await kv.list({ prefix: PREFIX, cursor });
    keys.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  const items = await Promise.all(
    keys.map(async (key) => {
      const raw = await kv.get(key);
      if (!raw) return null;
      try {
        const c = JSON.parse(raw);
        return { ...c, id: key };
      } catch {
        return null;
      }
    })
  );

  for (const c of items) {
    if (!c || !c.threadId) continue;
    const tid = c.threadId;
    if (!out[tid]) out[tid] = [];
    const { threadId, ...rest } = c;
    out[tid].push(rest);
  }
  for (const list of Object.values(out)) {
    list.sort((a, b) => a.ts - b.ts);
  }
  return out;
}

export async function onRequest(context) {
  const { request, env } = context;
  const kv = env.COMMENTS_KV;
  if (!kv) {
    return json({ error: 'COMMENTS_KV binding missing — check Pages → Settings → Functions' }, 500);
  }

  const method = request.method;

  if (method === 'GET') {
    return json(await listAll(kv));
  }

  let body = {};
  try { body = await request.json(); } catch {}

  if (method === 'POST') {
    const text = (body.text || '').toString().trim();
    if (!text) return json({ error: 'text required' }, 400);
    const targetId = (body.targetId || '').toString();
    if (!targetId) return json({ error: 'targetId required' }, 400);
    const author = (body.author || 'Anonymous').toString().slice(0, 80);
    const id = newId();
    const c = {
      threadId: targetId,
      author,
      text: text.slice(0, 2000),
      ts: Date.now(),
    };
    await kv.put(id, JSON.stringify(c));
    const { threadId, ...rest } = c;
    return json({ ...rest, id, threadId });
  }

  if (method === 'PATCH' || method === 'DELETE') {
    const id = (body.id || '').toString();
    if (!id || !id.startsWith(PREFIX)) return json({ error: 'id required' }, 400);
    if (method === 'DELETE') {
      await kv.delete(id);
      return json({ id, deleted: true });
    }
    // PATCH = toggle done
    const raw = await kv.get(id);
    if (!raw) return json({ error: 'not found' }, 404);
    let c;
    try { c = JSON.parse(raw); } catch { return json({ error: 'corrupt' }, 500); }
    c.done = !c.done;
    await kv.put(id, JSON.stringify(c));
    const { threadId, ...rest } = c;
    return json({ ...rest, id, threadId });
  }

  return json({ error: 'method not allowed' }, 405);
}
