import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sheetMode } from '@/lib/sheet';

export async function POST(req: Request) {
  if (!sheetMode()) return NextResponse.json({ ok: false, error: 'Not enabled' }, { status: 404 });
  const p = z.object({ sku: z.string().trim().min(1).max(40), size: z.enum(['M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL']) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  const payload = JSON.stringify({ ...p.data, secret: process.env.SHEET_SECRET || undefined });
  try {
    // Apps Script returns a 302 redirect; use manual redirect to follow it properly
    const r = await fetch(process.env.SHEET_URL!, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, cache: 'no-store', signal: AbortSignal.timeout(15000),
      redirect: 'manual', body: payload,
    });
    let res = r;
    // Follow redirect chain (Apps Script typically redirects once to script.googleusercontent.com)
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (loc) {
        res = await fetch(loc, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      }
    }
    const text = await res.text();
    let j: { ok: boolean; error?: string };
    try { j = JSON.parse(text); } catch { j = { ok: false, error: 'Unexpected response from stock sheet' }; }
    return NextResponse.json(j, { status: j.ok ? 200 : 409 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Could not reach the stock sheet. Please try again.' }, { status: 502 });
  }
}
