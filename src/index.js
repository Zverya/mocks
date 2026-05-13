// Cloudflare Worker — handles /api/comments and falls through to static assets.
//
// Wrangler config (wrangler.jsonc) points `main` here and declares an ASSETS
// binding for static files. Anything that isn't /api/comments goes to env.ASSETS
// which serves index.html, ptz.html, etc.
//
// Shared comments backend. Each comment is its own KV key (e.g. `c:abc123`) so
// concurrent writes touch different keys and never race, even on
// eventually-consistent reads.
//
// Setup (one-time, in the Cloudflare dashboard):
//   1. Workers & Pages → KV → Create namespace called `COMMENTS`.
//   2. Open this Worker → Settings → Bindings → Add → KV namespace.
//      Variable name: `COMMENTS_KV`, KV namespace: pick `COMMENTS`.
//   (Or: paste the namespace id into wrangler.jsonc kv_namespaces[].id.)

const PREFIX = "c:";

function newId() {
  return PREFIX + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function listAll(kv) {
  const out = {};
  let cursor;
  const keys = [];
  do {
    const page = await kv.list({ prefix: PREFIX, cursor });
    for (const k of page.keys) keys.push(k.name);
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
    if (!out[c.threadId]) out[c.threadId] = [];
    const { threadId, ...rest } = c;
    out[c.threadId].push(rest);
  }
  for (const list of Object.values(out)) list.sort((a, b) => a.ts - b.ts);
  return out;
}

async function handleComments(request, env) {
  const kv = env.COMMENTS_KV;
  if (!kv) {
    return json(
      { error: "COMMENTS_KV binding missing — add it in Worker → Settings → Bindings" },
      500
    );
  }

  if (request.method === "GET") return json(await listAll(kv));

  let body = {};
  try { body = await request.json(); } catch {}

  if (request.method === "POST") {
    const text = (body.text || "").toString().trim();
    if (!text) return json({ error: "text required" }, 400);
    const targetId = (body.targetId || "").toString();
    if (!targetId) return json({ error: "targetId required" }, 400);
    const author = (body.author || "Anonymous").toString().slice(0, 80);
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

  if (request.method === "PATCH" || request.method === "DELETE") {
    const id = (body.id || "").toString();
    if (!id || !id.startsWith(PREFIX)) return json({ error: "id required" }, 400);
    if (request.method === "DELETE") {
      await kv.delete(id);
      return json({ id, deleted: true });
    }
    const raw = await kv.get(id);
    if (!raw) return json({ error: "not found" }, 404);
    let c;
    try { c = JSON.parse(raw); } catch { return json({ error: "corrupt" }, 500); }
    c.done = !c.done;
    await kv.put(id, JSON.stringify(c));
    const { threadId, ...rest } = c;
    return json({ ...rest, id, threadId });
  }

  return json({ error: "method not allowed" }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/comments") {
      return handleComments(request, env);
    }
    // Everything else → static assets (index.html, ptz.html, …)
    return env.ASSETS.fetch(request);
  },
};
