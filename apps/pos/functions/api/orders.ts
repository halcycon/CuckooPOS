import type { EventContext } from '@cloudflare/workers-types';
import type { Env } from '../_middleware';
import { json, error, corsHeaders } from '../_middleware';
import { nanoid } from 'nanoid';

function generateOrderNumber() {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(
    Math.random() * 9000 + 1000,
  )}`;
}

// GET /api/orders
export async function onRequestGet({ env, request }: EventContext<Env, string, unknown>) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const sql = status
      ? 'SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC LIMIT 100'
      : 'SELECT * FROM orders ORDER BY created_at DESC LIMIT 100';
    const orders = await env.DB.prepare(sql)
      .bind(...(status ? [status] : []))
      .all()
      .then((r) => r.results);
    return json(orders);
  } catch (e) {
    return error(String(e), 500);
  }
}

// POST /api/orders - create order
export async function onRequestPost({ env, request }: EventContext<Env, string, unknown>) {
  try {
    const body = await request.json() as {
      type?: string;
      lines: Array<{ itemId: string; itemName: string; quantity: number; unitPrice: number; tax?: number; notes?: string }>;
      subtotal: number;
      taxTotal: number;
      total: number;
      tabId?: string;
      tableId?: string;
      notes?: string;
    };

    const id = `ord_${nanoid(10)}`;
    const orderNumber = generateOrderNumber();

    await env.DB.prepare(
      `INSERT INTO orders (id, order_number, type, status, subtotal, tax_total, discount_total, total, tab_id, table_id, notes)
       VALUES (?, ?, ?, 'pending', ?, ?, 0, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        orderNumber,
        body.type ?? 'counter',
        body.subtotal,
        body.taxTotal,
        body.total,
        body.tabId ?? null,
        body.tableId ?? null,
        body.notes ?? null,
      )
      .run();

    // Insert lines
    for (const line of body.lines) {
      const lineId = `ol_${nanoid(10)}`;
      await env.DB.prepare(
        `INSERT INTO order_lines (id, order_id, item_id, item_name, quantity, unit_price, tax, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(lineId, id, line.itemId, line.itemName, line.quantity, line.unitPrice, line.tax ?? 0, line.notes ?? null)
        .run();
    }

    return json({ id, orderNumber }, 201);
  } catch (e) {
    return error(String(e), 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
