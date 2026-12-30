'use client';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { inr, waLink } from '@/lib/utils';
import type { Product } from '@/lib/types';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Chandigarh','Puducherry','Andaman & Nicobar','Dadra & Nagar Haveli and Daman & Diu','Lakshadweep'];

function CheckoutInner() {
  const params = useSearchParams();
  const router = useRouter();
  const sku = params.get('sku') || '';
  const selectedSize = params.get('size') || '';

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', mobile: '', address: '', city: '', state: '', pincode: '' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!sku) return;
    fetch(`/api/product?sku=${encodeURIComponent(sku)}`)
      .then((r) => r.json())
      .then((d) => { if (d.ok) setProduct(d.product); else setErr('Product not found'); })
      .catch(() => setErr('Could not load product'))
      .finally(() => setLoading(false));
  }, [sku]);

  if (!sku || !selectedSize) return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-4xl">No product selected</h1>
      <Link href="/shop" className="btn-primary mt-6 inline-block">Browse products</Link>
    </div>
  );

  if (loading) return <p className="p-10 text-center">Loading...</p>;
  if (!product) return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-4xl">Product not found</h1>
      <Link href="/shop" className="btn-primary mt-6 inline-block">Browse products</Link>
    </div>
  );

  const sizeObj = (product.product_sizes || []).find((s) => s.size === selectedSize);
  const price = sizeObj?.price ?? product.price ?? 0;
  const imageUrl = (product.product_images || []).find((i) => i.is_main)?.url || (product.product_images || [])[0]?.url || '';

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const r = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku, size: selectedSize }),
      });
      const d = await r.json();
      if (d.ok) {
        const q = new URLSearchParams({
          sku, size: selectedSize, price: String(price),
          customerName: f.name, mobile: f.mobile,
          productName: product!.name,
        });
        router.push(`/order-confirmation?${q.toString()}`);
      } else {
        setErr(d.error || 'Sorry, that size just sold out.');
      }
    } catch {
      setErr('Something went wrong. Please try again.');
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl">Checkout</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_380px]">
        <form onSubmit={placeOrder} className="card space-y-4">
          <h2 className="text-2xl">Delivery details</h2>
          <div>
            <label className="label">Full name</label>
            <input required minLength={2} className="input" value={f.name} onChange={set('name')} autoComplete="name" />
          </div>
          <div>
            <label className="label">Mobile number</label>
            <input required pattern="[6-9][0-9]{9}" inputMode="numeric" maxLength={10} className="input" value={f.mobile} onChange={set('mobile')} autoComplete="tel-national" title="10-digit Indian mobile number" />
          </div>
          <div>
            <label className="label">Complete delivery address</label>
            <textarea required minLength={8} rows={3} className="input" value={f.address} onChange={set('address')} autoComplete="street-address" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">City</label>
              <input required className="input" value={f.city} onChange={set('city')} autoComplete="address-level2" />
            </div>
            <div>
              <label className="label">State</label>
              <select required className="input" value={f.state} onChange={set('state')}>
                <option value="">Select</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">PIN code</label>
              <input required pattern="[0-9]{6}" inputMode="numeric" maxLength={6} className="input" value={f.pincode} onChange={set('pincode')} autoComplete="postal-code" />
            </div>
          </div>
          {err && <p role="alert" className="rounded bg-rose/40 p-3 text-sm text-rosedeep">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? 'Placing order...' : `Place Order - ${inr(price)}`}
          </button>
          <p className="text-center text-xs text-[#2b2024]/60">You will be directed to pay via UPI after placing your order.</p>
        </form>

        <div className="card">
          <h2 className="text-2xl">Order summary</h2>
          <div className="mt-4 flex gap-4">
            {imageUrl && <img src={imageUrl} alt={product.name} className="h-28 w-20 rounded object-cover" />}
            <div className="flex-1 text-sm">
              <p className="font-serif text-xl text-burgundy">{product.code}</p>
              <p>{product.name}</p>
              <p className="mt-1 text-[#2b2024]/70">Size: {selectedSize}</p>
            </div>
          </div>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt>Price</dt><dd>{inr(price)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>Free</dd></div>
            <div className="flex justify-between border-t border-rose/60 pt-2 text-base font-medium text-burgundy">
              <dt>Total</dt><dd>{inr(price)}</dd>
            </div>
          </dl>
          <a href={waLink(`Hi SANIA, I have a question about ${sku}`)} target="_blank" rel="noreferrer" className="mt-4 block text-center text-sm text-burgundy underline">Need help? Chat on WhatsApp</a>
        </div>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <CheckoutInner />
    </Suspense>
  );
}
