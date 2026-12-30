import { NextResponse } from 'next/server';
import { sheetMode, fetchSheetRows, rowToProduct } from '@/lib/sheet';

export async function GET(req: Request) {
  if (!sheetMode()) return NextResponse.json({ ok: false, error: 'Not enabled' }, { status: 404 });
  const sku = new URL(req.url).searchParams.get('sku')?.trim();
  if (!sku) return NextResponse.json({ ok: false, error: 'Missing sku' }, { status: 400 });
  try {
    const rows = await fetchSheetRows();
    const idx = rows.findIndex((r) => r.sku.trim().toUpperCase() === sku.toUpperCase());
    if (idx < 0) return NextResponse.json({ ok: false, error: 'Product not found' }, { status: 404 });
    const product = rowToProduct(rows[idx], idx);
    return NextResponse.json({ ok: true, product });
  } catch {
    return NextResponse.json({ ok: false, error: 'Could not load product data' }, { status: 502 });
  }
}
