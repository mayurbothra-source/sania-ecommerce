'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { inr, waLink } from '@/lib/utils';

const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID || '';

type OrderItem = { code: string; name: string; size: string; qty: number; price: number };

function ConfirmationInner() {
  const params = useSearchParams();
  const total = Number(params.get('total')) || 0;
  const customerName = params.get('customerName') || '';
  let items: OrderItem[] = [];
  try { items = JSON.parse(params.get('items') || '[]'); } catch {}

  if (!total || !items.length) return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-4xl">No order found</h1>
      <Link href="/shop" className="btn-primary mt-6 inline-block">Browse products</Link>
    </div>
  );

  const txnNote = items.length === 1
    ? `SANIA Order ${items[0].code} Size ${items[0].size}`
    : `SANIA Order ${items.length} items`;
  const upiLink = UPI_ID
    ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent('SANIA')}&am=${total}&cu=INR&tn=${encodeURIComponent(txnNote)}`
    : '';

  const itemLines = items.map((i) => `${i.code} - ${i.name} (${i.size}) x${i.qty} = ${inr(i.price * i.qty)}`).join('\n');
  const whatsappText = `Hi SANIA, I just placed an order:\n\n${itemLines}\n\nTotal: ${inr(total)}\nName: ${customerName}\n\nPlease confirm my order.`;

  return (
    <div className="mx-auto max-w-lg px-4 py-10 text-center">
      <div className="rounded-full mx-auto flex h-16 w-16 items-center justify-center bg-green-100">
        <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="mt-4 text-3xl text-burgundy">Order Placed!</h1>
      <p className="mt-2 text-[#2b2024]/70">
        {items.length === 1
          ? <>Your order for <strong>{items[0].code}</strong> ({items[0].name}) in size <strong>{items[0].size}</strong> has been reserved.</>
          : <>Your order for <strong>{items.length} items</strong> has been reserved.</>}
      </p>

      <div className="card mt-6 text-left">
        <h2 className="text-xl">Order Details</h2>
        <ul className="mt-3 divide-y divide-rose/50">
          {items.map((item, idx) => (
            <li key={idx} className="flex justify-between py-2 text-sm">
              <div>
                <p className="font-medium">{item.code} - {item.name}</p>
                <p className="text-[#2b2024]/70">Size {item.size} x {item.qty}</p>
              </div>
              <p className="font-medium">{inr(item.price * item.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-[#2b2024]/70">Shipping</dt><dd className="font-medium">Free</dd></div>
          <div className="flex justify-between border-t border-rose/60 pt-2 text-base text-burgundy"><dt className="font-medium">Total</dt><dd className="font-bold">{inr(total)}</dd></div>
        </dl>
      </div>

      <div className="mt-6 space-y-4">
        {upiLink ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#2b2024]/80">Step 1: Pay via UPI</p>
            <button type="button" onClick={() => { window.location.href = upiLink; }} className="btn-primary w-full flex items-center justify-center gap-2">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M10.5 13.5L7.5 21l-3-3L1.5 21l3-7.5h6zm3-3L16.5 3l3 3L22.5 3l-3 7.5h-6zM12 12l-1.5-6h3L12 12zm0 0l1.5 6h-3l1.5-6z"/></svg>
              Pay {inr(total)} via UPI
            </button>
            <p className="text-xs text-[#2b2024]/60">UPI ID: <span className="select-all font-medium">{UPI_ID}</span></p>
            <p className="text-xs text-[#2b2024]/50">If the button doesn&apos;t open your UPI app, copy the UPI ID above and pay manually in GPay / PhonePe / Paytm.</p>
          </div>
        ) : (
          <p className="text-sm text-rosedeep">UPI payment is not configured. Please pay via WhatsApp.</p>
        )}
        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-rose/60" />
          <span className="px-3 text-xs text-[#2b2024]/50">then</span>
          <div className="flex-1 border-t border-rose/60" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-[#2b2024]/80">Step 2: Confirm on WhatsApp</p>
          <a href={waLink(whatsappText)} target="_blank" rel="noreferrer" className="btn-outline w-full flex items-center justify-center gap-2">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.832-1.438A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a8 8 0 01-4.243-1.214l-.293-.175-3.047.799.813-2.97-.192-.304A7.963 7.963 0 014 12a8 8 0 1116 0 8 8 0 01-8 8z"/></svg>
            Confirm on WhatsApp
          </a>
        </div>
      </div>

      <p className="mt-6 text-xs text-[#2b2024]/60">
        Your stock has been reserved. Please complete the UPI payment and confirm on WhatsApp to process your order.
      </p>

      <Link href="/shop" className="mt-4 inline-block text-sm text-burgundy underline">Continue shopping</Link>
    </div>
  );
}

export default function OrderConfirmation() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <ConfirmationInner />
    </Suspense>
  );
}
