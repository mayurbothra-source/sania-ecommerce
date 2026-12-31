import 'server-only';
import type { Product, Size } from './types';
import { slugify } from './utils';
import { productImages } from './productImages';

export const sheetMode = () => !!process.env.SHEET_URL;

type Row = { sku: string; name: string; category: string; price: number | null; image: string; sizes: Record<string, number | null>; prices: Record<string, number | null>; active: boolean };
const ORDER = ['M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'];

export async function fetchSheetRows(): Promise<Row[]> {
  let r = await fetch(process.env.SHEET_URL!, { cache: 'no-store', signal: AbortSignal.timeout(10000), redirect: 'manual' });
  if (r.status >= 300 && r.status < 400) {
    const loc = r.headers.get('location');
    if (loc) r = await fetch(loc, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  }
  const text = await r.text();
  const j = JSON.parse(text);
  if (!j.ok) throw new Error(j.error || 'Sheet error');
  return j.products as Row[];
}

export function rowToProduct(r: Row, i: number, base?: Product): Product {
  const prices = r.prices || {};
  const sizes: Size[] = ORDER.filter((s) => r.sizes[s] !== null && r.sizes[s] !== undefined)
    .map((s, n) => ({ id: `${r.sku}-${s}`, product_id: r.sku, size: s, stock: Math.max(0, Number(r.sizes[s]) || 0), price: prices[s] ?? r.price, enabled: true, sort_order: n }));
  const basePrice = sizes.find((s) => s.price != null)?.price ?? r.price;
  const files = productImages[r.sku.toUpperCase()] || [];
  return {
    ...(base || { fabric: 'Soft cotton', fit: 'Straight', sleeve: '3/4 sleeve', length: null, colour: null, colour_hex: null, tagline: null, description: null, perfect_for: [], mrp: null, is_featured: false, is_new: false, out_of_stock: false, created_at: new Date(2026, 0, 1 + i).toISOString() }),
    id: r.sku, code: r.sku, slug: slugify(r.sku), name: r.name || base?.name || r.sku, collection: r.category || 'Cotton Kurtis',
    price: basePrice, is_active: r.active, sort_order: i, product_sizes: sizes,
    product_images: files.map((url, n) => ({ id: `${r.sku}-img${n}`, product_id: r.sku, url, kind: n === 0 ? 'front' as const : 'back' as const, is_main: n === 0, sort_order: n })),
  } as Product;
}
