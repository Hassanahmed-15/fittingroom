import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import Logo from "./Logo.jsx";

const links = [
  { label: "Men", to: "/products?category=Men" },
  { label: "Kids", to: "/products?category=Kids" },
  { label: "New In", to: "/products?sort=newest" },
  { label: "Fitting Room", to: "/fitting-room/men-cuban-shirt" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { totals } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-stonewash/90 backdrop-blur">
      <div className="overflow-hidden bg-ink py-2 text-stonewash">
        <div className="marquee-track text-[0.68rem] font-semibold uppercase tracking-[0.28em]">
          {Array.from({ length: 2 }).map((_, b) => (
            <span key={b} className="inline-flex">
              {["Free shipping over $50", "·", "COD nationwide", "·", "New summer drop is live", "·", "Try before you buy", "·"].map((t, i) => (
                <span key={i} className="mx-4">{t}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="wrap grid h-20 grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center gap-6">
          <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <nav className="hidden gap-7 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                className={({ isActive }) =>
                  `link-underline text-xs font-bold uppercase tracking-[0.14em] ${isActive ? "text-copper" : "text-ink"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="justify-self-center">
          <Logo />
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link to="/products" className="hidden text-ink hover:text-copper sm:block" aria-label="Search">
            <Search size={20} />
          </Link>
          <Link to="/login" className="hidden text-ink hover:text-copper sm:block" aria-label="Account">
            <User size={20} />
          </Link>
          <Link to="/cart" className="relative text-ink hover:text-copper" aria-label="Bag">
            <ShoppingBag size={21} />
            {totals.count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-copper px-1 text-[10px] font-bold text-white">
                {totals.count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {open && (
        <nav className="border-t border-ink/10 bg-stonewash md:hidden">
          <div className="wrap grid py-3">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                onClick={() => setOpen(false)}
                className="py-3 text-sm font-bold uppercase tracking-[0.14em]"
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
