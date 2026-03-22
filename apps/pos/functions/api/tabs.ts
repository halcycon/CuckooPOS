import type { EventContext } from '@cloudflare/workers-types';
import type { Env } from '../_middleware';
import { json, error, corsHeaders } from '../_middleware';

// GET /api/tabs
export async function onRequestGet({ env }: EventContext<Env, string, unknown>) {
  try {
    const tabs = await env.DB.prepare(
      "SELECT * FROM tabs WHERE status = 'open' ORDER BY created_at DESC",
    )
      .all()
      .then((r) => r.results);
    return json(tabs);
  } catch (e) {
    return error(String(e), 500);
  }
}

// POST /api/tabs
export async function onRequestPost({ env, request }: EventContext<Env, string, unknown>) {
  try {
    const body = await request.json() as { name: string; userId?: string };
    const id = `tab_${crypto.randomUUID().slice(0, 10)}`;
    await env.DB.prepare(
      "INSERT INTO tabs (id, name, status, user_id) VALUES (?, ?, 'open', ?)",
    )
      .bind(id, body.name, body.userId ?? null)
      .run();
    return json({ id, name: body.name, status: 'open' }, 201);
  } catch (e) {
    return error(String(e), 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
