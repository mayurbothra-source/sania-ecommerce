import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sheetMode, fetchSheetRows, rowToProduct } from '@/lib/sheet';
import { mainImage, slugify } from '@/lib/utils';

const cartSchema = z.array(z.object({ productId: z.string().min(1), size: z.string().min(1).max(10), qty: z.number().int().min(1).max(10) })).max(30);

export async function POST(req: Request) {
  const p = cartSchema.safeParse((await req.json().catch(() => ({}))).items);
  if (!p.success) return NextResponse.json({ error: 'Invalid cart' }, { status: 400 });
  if (!p.data.length) return NextResponse.json({ lines: [], subtotal: 0, shipping: 0, total: 0, ok: false });

  if (!sheetMode()) return NextResponse.json({ error: 'Not configured' }, { status: 500 });

  const rows = await fetchSheetRows();
  const products = rows.map((r, i) => rowToProduct(r, i));
  const byCode = new Map(products.map((p) => [p.code.toUpperCase(), p]));

  let subtotal = 0;
  let ok = true;
  const lines = p.data.map((item) => {
    const prod = byCode.get(item.productId.toUpperCase());
    if (!prod) return { productId: item.productId, size: item.size, qty: item.qty, code: item.productId, name: 'Unknown', slug: '', image: '', unitPrice: 0, lineTotal: 0, stock: 0, error: 'Product not found' };
    const sizeObj = (prod.product_sizes || []).find((s) => s.size === item.size);
    const stock = sizeObj?.stock ?? 0;
    const unitPrice = sizeObj?.price ?? prod.price ?? 0;
    const qty = Math.min(item.qty, stock);
    const lineTotal = unitPrice * qty;
    const error = stock < 1 ? 'Out of stock' : stock < item.qty ? `Only ${stock} available` : undefined;
    if (error) ok = false;
    subtotal += lineTotal;
    return { productId: item.productId, size: item.size, qty: item.qty, code: prod.code, name: prod.name, slug: prod.slug, image: mainImage(prod), unitPrice, lineTotal, stock, error };
  });

  return NextResponse.json({ lines, subtotal, shipping: 0, total: subtotal, ok });
}
