import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-stonewash">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-6 text-stonewash/60">
            An edit of everyday essentials, shot on real people. No filters — just fits.
          </p>
        </div>

        <FooterCol title="Shop" items={[
          ["Men", "/products?category=Men"],
          ["Kids", "/products?category=Kids"],
          ["New In", "/products?sort=newest"],
          ["Sale", "/products?sort=sale"],
        ]} />
        <FooterCol title="Help" items={[
          ["Contact", "/contact"],
          ["About", "/about"],
          ["Fitting Room", "/fitting-room/men-cuban-shirt"],
          ["Account", "/login"],
        ]} />

        <div>
          <h4 className="eyebrow text-copper">Newsletter</h4>
          <p className="mt-4 text-sm text-stonewash/60">Drops, restocks, early access.</p>
          <form className="mt-4 flex" onSubmit={(e) => e.preventDefault()}>
            <input className="field rounded-none border-stonewash/20 bg-transparent text-stonewash placeholder:text-stonewash/40" placeholder="Email address" />
            <button className="btn btn-copper rounded-none">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-stonewash/15 py-5">
        <div className="wrap flex flex-col gap-2 text-xs text-stonewash/40 sm:flex-row sm:justify-between">
          <span>© 2026 Urban Threads. All rights reserved.</span>
          <span>Instagram · Facebook · TikTok</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }) {
  return (
    <div>
      <h4 className="eyebrow text-copper">{title}</h4>
      <div className="mt-4 grid gap-3 text-sm text-stonewash/70">
        {items.map(([label, to]) => (
          <Link key={label} to={to} className="w-fit link-underline">{label}</Link>
        ))}
      </div>
    </div>
  );
}
