import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { deliveryCharge, formatPrice, freeShippingThreshold } from "../utils/money.js";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, totals } = useCart();
  const shipping = totals.subtotal > freeShippingThreshold || totals.subtotal === 0 ? 0 : deliveryCharge;

  if (items.length === 0) {
    return (
      <div className="wrap py-24 text-center">
        <ShoppingBag size={40} className="mx-auto text-clay/40" />
        <h1 className="mt-5 text-3xl font-extrabold uppercase">Your bag is empty</h1>
        <p className="mt-2 text-clay/70">Let's fix that.</p>
        <Link to="/products" className="btn btn-dark mt-6">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="wrap py-12">
      <h1 className="text-5xl font-extrabold uppercase">Your Bag</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {items.map((item) => (
            <div key={item.key} className="flex gap-4 py-5">
              <div className="h-28 w-24 shrink-0 overflow-hidden bg-oat">
                <img src={item.image} alt={item.name} className="h-full w-full object-contain object-center p-1" />
              </div>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold leading-tight">{item.name}</h3>
                    <p className="mt-1 text-xs uppercase tracking-wide text-clay/70">
                      {item.selectedColor} · Size {item.selectedSize}
                    </p>
                  </div>
                  <button onClick={() => removeFromCart(item.key)} className="text-clay hover:text-copper" aria-label="Remove">
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center border border-ink/20">
                    <button onClick={() => updateQuantity(item.key, item.quantity - 1)} className="grid h-9 w-9 place-items-center hover:bg-ink hover:text-stonewash"><Minus size={14} /></button>
                    <span className="w-9 text-center text-sm font-bold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.key, item.quantity + 1)} className="grid h-9 w-9 place-items-center hover:bg-ink hover:text-stonewash"><Plus size={14} /></button>
                  </div>
                  <span className="font-bold">{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit border border-ink/10 bg-white p-6">
          <h2 className="text-xl font-extrabold uppercase">Summary</h2>
          <div className="mt-5 grid gap-3 text-sm">
            <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
            <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} />
            <div className="my-2 border-t border-ink/10" />
            <Row label="Total" value={formatPrice(totals.subtotal + shipping)} bold />
          </div>
          <Link to="/checkout" className="btn btn-dark mt-6 w-full">Checkout</Link>
          <Link to="/products" className="btn btn-outline mt-3 w-full">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-extrabold" : "text-clay/80"}`}>
      <span>{label}</span>
      <span className={bold ? "" : "font-semibold text-ink"}>{value}</span>
    </div>
  );
}
