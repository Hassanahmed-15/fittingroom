import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { deliveryCharge, formatPrice, freeShippingThreshold } from "../utils/money.js";

export default function Checkout() {
  const { items, totals, clearCart } = useCart();
  const [done, setDone] = useState(false);
  const shipping = totals.subtotal > freeShippingThreshold || totals.subtotal === 0 ? 0 : deliveryCharge;

  if (done) {
    return (
      <div className="wrap py-24 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-copper text-white"><Check size={30} /></div>
        <h1 className="mt-6 text-4xl font-extrabold uppercase">Order placed</h1>
        <p className="mt-2 text-clay/70">Thanks! A confirmation is on its way. (Demo — no real payment taken.)</p>
        <Link to="/products" className="btn btn-dark mt-6">Keep shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl font-extrabold uppercase">Nothing to check out</h1>
        <Link to="/products" className="btn btn-dark mt-6">Go shopping</Link>
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    clearCart();
    setDone(true);
  };

  return (
    <div className="wrap py-12">
      <h1 className="text-5xl font-extrabold uppercase">Checkout</h1>
      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-8">
          <section>
            <h2 className="eyebrow text-copper">Shipping details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input required className="field" placeholder="Full name" />
              <input required className="field" placeholder="Phone number" />
              <input required className="field sm:col-span-2" placeholder="Email address" type="email" />
              <input required className="field sm:col-span-2" placeholder="Street address" />
              <input required className="field" placeholder="City" />
              <input required className="field" placeholder="Postal code" />
            </div>
          </section>
          <section>
            <h2 className="eyebrow text-copper">Payment</h2>
            <div className="mt-4 grid gap-3">
              <label className="flex items-center gap-3 border border-ink/15 bg-white p-4">
                <input type="radio" name="pay" defaultChecked /> <span className="font-semibold">Cash on Delivery</span>
              </label>
              <label className="flex items-center gap-3 border border-ink/15 bg-white p-4">
                <input type="radio" name="pay" /> <span className="font-semibold">Card Payment</span>
              </label>
            </div>
          </section>
        </div>

        <aside className="h-fit border border-ink/10 bg-white p-6">
          <h2 className="text-xl font-extrabold uppercase">Your order</h2>
          <div className="mt-4 grid gap-3">
            {items.map((i) => (
              <div key={i.key} className="flex justify-between text-sm">
                <span className="text-clay/80">{i.name} × {i.quantity}</span>
                <span className="font-semibold">{formatPrice(i.price * i.quantity)}</span>
              </div>
            ))}
            <div className="my-2 border-t border-ink/10" />
            <div className="flex justify-between text-sm text-clay/80"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            <div className="flex justify-between text-base font-extrabold"><span>Total</span><span>{formatPrice(totals.subtotal + shipping)}</span></div>
          </div>
          <button type="submit" className="btn btn-copper mt-6 w-full">Place order</button>
        </aside>
      </form>
    </div>
  );
}
