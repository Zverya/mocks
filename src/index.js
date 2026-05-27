// Cloudflare Worker — handles /api/comments and falls through to static assets.
//
// Wrangler config (wrangler.jsonc) points `main` here, declares an ASSETS
// binding for static files, and a D1 database binding for comment storage.
// `/` redirects to `/camera`; anything else that isn't /api/comments goes to
// env.ASSETS, which serves camera/index.html (at /camera), camera/edit.html
// (at /camera/edit), and the shared comment-layer assets/.
//
// D1 (SQLite) is strongly consistent — write-then-read returns the value
// immediately, unlike KV's eventually-consistent list().
//
// Setup (one-time, in the Cloudflare dashboard):
//   1. Workers & Pages → D1 → Create database called `comments`.
//   2. Open the database → Console → paste and run the SQL from
//      migrations/0001_init.sql (creates the `comments` table).
//   3. Open this Worker → Settings → Bindings → Add → D1 database.
//      Variable name: `COMMENTS_DB`, database: pick `comments`.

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

function rowToComment(row) {
  const c = {
    id: row.id,
    author: row.author,
    text: row.text,
    ts: row.ts,
    threadId: row.thread_id,
  };
  if (row.done) c.done = true;
  return c;
}

async function listAll(db) {
  const { results } = await db
    .prepare("SELECT id, thread_id, author, text, ts, done FROM comments ORDER BY ts ASC")
    .all();
  const out = {};
  for (const row of results) {
    const c = rowToComment(row);
    if (!out[c.threadId]) out[c.threadId] = [];
    const { threadId, ...rest } = c;
    out[c.threadId].push(rest);
  }
  return out;
}

async function handleComments(request, env) {
  const db = env.COMMENTS_DB;
  if (!db) {
    return json(
      { error: "COMMENTS_DB binding missing — add it in Worker → Settings → Bindings" },
      500
    );
  }

  if (request.method === "GET") return json(await listAll(db));

  let body = {};
  try { body = await request.json(); } catch {}

  if (request.method === "POST") {
    const text = (body.text || "").toString().trim();
    if (!text) return json({ error: "text required" }, 400);
    const targetId = (body.targetId || "").toString();
    if (!targetId) return json({ error: "targetId required" }, 400);
    const author = (body.author || "Anonymous").toString().slice(0, 80);
    const id = newId();
    const ts = Date.now();
    await db
      .prepare("INSERT INTO comments (id, thread_id, author, text, ts, done) VALUES (?, ?, ?, ?, ?, 0)")
      .bind(id, targetId, author, text.slice(0, 2000), ts)
      .run();
    return json({ id, author, text: text.slice(0, 2000), ts, threadId: targetId });
  }

  if (request.method === "PATCH" || request.method === "DELETE") {
    const id = (body.id || "").toString();
    if (!id || !id.startsWith(PREFIX)) return json({ error: "id required" }, 400);
    if (request.method === "DELETE") {
      await db.prepare("DELETE FROM comments WHERE id = ?").bind(id).run();
      return json({ id, deleted: true });
    }
    // PATCH = toggle done
    const row = await db
      .prepare("SELECT id, thread_id, author, text, ts, done FROM comments WHERE id = ?")
      .bind(id)
      .first();
    if (!row) return json({ error: "not found" }, 404);
    const newDone = row.done ? 0 : 1;
    await db.prepare("UPDATE comments SET done = ? WHERE id = ?").bind(newDone, id).run();
    const c = rowToComment({ ...row, done: newDone });
    return json({ ...c });
  }

  return json({ error: "method not allowed" }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/comments") {
      return handleComments(request, env);
    }
    // Root → camera page (the only camera in the prototype right now).
    // Future: /cameras list page lives at /, this redirect goes away.
    if (url.pathname === "/") {
      return Response.redirect(new URL("/camera", request.url).toString(), 302);
    }

    // SPA fallback for the Lumana Partner Portal (Angular) hosted under
    // /lumana-portal/. Static files (with extensions) are served directly;
    // everything else gets the directory index so the Angular Router can
    // resolve the client-side route.
    //
    // Note: we rewrite to "/lumana-portal/" (the directory) rather than
    // "/lumana-portal/index.html" because CF's default html_handling
    // (auto-trailing-slash) would 307-redirect the latter back to the former,
    // putting the worker in a fetch loop with `run_worker_first: true`.
    if (url.pathname.startsWith("/lumana-portal/")) {
      const sub = url.pathname.slice("/lumana-portal/".length);
      const lastSegment = sub.split("/").pop() ?? "";
      if (lastSegment.includes(".")) {
        return env.ASSETS.fetch(request);
      }
      const fallback = new Request(
        new URL("/lumana-portal/", request.url),
        request
      );
      return env.ASSETS.fetch(fallback);
    }

    return env.ASSETS.fetch(request);
  },
};
