import type { EventContext } from '@cloudflare/workers-types';
import type { Env } from '../_middleware';
import { json, error, corsHeaders } from '../_middleware';

// GET /api/categories
export async function onRequestGet({ env }: EventContext<Env, string, unknown>) {
  try {
    const cats = await env.DB.prepare(
      'SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order',
    )
      .all()
      .then((r) => r.results);
    return json(cats);
  } catch (e) {
    return error(String(e), 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
