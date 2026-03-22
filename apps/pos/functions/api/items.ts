import type { EventContext } from '@cloudflare/workers-types';
import type { Env } from '../_middleware';
import { json, error, corsHeaders } from '../_middleware';

// GET /api/items - list all active items
export async function onRequestGet({ env }: EventContext<Env, string, unknown>) {
  try {
    const items = await env.DB.prepare(
      `SELECT i.*,
              json_group_array(
                CASE WHEN mg.id IS NOT NULL THEN
                  json_object('id', mg.id, 'name', mg.name,
                    'minSelections', mg.min_selections,
                    'maxSelections', mg.max_selections)
                END
              ) FILTER (WHERE mg.id IS NOT NULL) AS modifier_groups
       FROM items i
       LEFT JOIN modifier_groups mg ON mg.item_id = i.id
       WHERE i.is_active = 1
       GROUP BY i.id
       ORDER BY i.sort_order`,
    )
      .all()
      .then((r) => r.results);

    return json(items);
  } catch (e) {
    return error(String(e), 500);
  }
}

// OPTIONS
export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
