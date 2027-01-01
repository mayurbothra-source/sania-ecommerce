'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';
import { useCart } from '@/lib/cart';
import { usePricedCart } from '@/lib/usePricedCart';
import { inr, waLink } from '@/lib/utils';
import OrderSummary from '@/components/OrderSummary';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Chandigarh','Puducherry','Andaman & Nicobar','Dadra & Nagar Haveli and Daman & Diu','Lakshadweep'];

function CheckoutInner() {
  const router = useRouter();
  const { items, clear } = useCart();
  const { priced, loading } = usePricedCart();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', mobile: '', address: '', city: '', state: '', pincode: '' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  if (loading || !priced) return <p className="p-10 text-center">Loading...</p>;
  if (!priced.lines.length) return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-4xl">Your cart is empty</h1>
      <Link href="/shop" className="btn-primary mt-6 inline-block">Browse products</Link>
    </div>
  );

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const errors: string[] = [];
      for (const line of priced!.lines) {
        const r = await fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sku: line.code, size: line.size, qty: line.qty }),
        });
        const d = await r.json();
        if (!d.ok) errors.push(`${line.code} (${line.size}): ${d.error || 'sold out'}`);
      }
      if (errors.length) {
        setErr('Some items could not be ordered:\n' + errors.join('\n'));
        setBusy(false);
        return;
      }
      const itemsSummary = priced!.lines.map((l) => ({ code: l.code, name: l.name, size: l.size, qty: l.qty, price: l.unitPrice }));
      const q = new URLSearchParams({
        total: String(priced!.total),
        items: JSON.stringify(itemsSummary),
        customerName: f.name,
        mobile: f.mobile,
      });
      clear();
      router.push(`/order-confirmation?${q.toString()}`);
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
          {err && <p role="alert" className="whitespace-pre-line rounded bg-rose/40 p-3 text-sm text-rosedeep">{err}</p>}
          <button className="btn-primary w-full" disabled={busy || !priced.ok}>
            {busy ? 'Placing order...' : `Place Order - ${inr(priced.total)}`}
          </button>
          <p className="text-center text-xs text-[#2b2024]/60">You will be directed to pay via UPI after placing your order.</p>
        </form>

        <div className="space-y-4">
          <OrderSummary priced={priced} />
          <a href={waLink('Hi SANIA, I have a question about my order')} target="_blank" rel="noreferrer" className="block text-center text-sm text-burgundy underline">Need help? Chat on WhatsApp</a>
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
