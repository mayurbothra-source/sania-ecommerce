import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sheetMode } from '@/lib/sheet';

export async function POST(req: Request) {
  if (!sheetMode()) return NextResponse.json({ ok: false, error: 'Not enabled' }, { status: 404 });
  const p = z.object({ sku: z.string().trim().min(1).max(40), size: z.enum(['M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL']), qty: z.number().int().min(1).max(10).optional() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  try {
    let r = await fetch(process.env.SHEET_URL!, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, cache: 'no-store', signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ ...p.data, secret: process.env.SHEET_SECRET || undefined }),
      redirect: 'manual',
    });
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get('location');
      if (loc) r = await fetch(loc, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    }
    const text = await r.text();
    const j = JSON.parse(text);
    return NextResponse.json(j, { status: j.ok ? 200 : 409 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Could not reach the stock sheet. Please try again.' }, { status: 502 });
  }
}
