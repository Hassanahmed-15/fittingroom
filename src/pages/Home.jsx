import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw, Sparkles, Truck } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";
import { products } from "../data/products.js";
import { formatPrice } from "../utils/money.js";

export default function Home() {
  const men = products.filter((product) => product.category === "Men");
  const kids = products.filter((product) => product.category === "Kids");
  const heroProduct = men[1] || products[0];
  const lineup = products.slice(0, 8);

  return (
    <div className="bg-stonewash">
      <section className="wrap grid items-center gap-10 py-12 md:grid-cols-2 md:py-16">
        <div>
          <p className="eyebrow text-copper">URBAN THREADS</p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold uppercase leading-tight text-ink md:text-6xl">
            New Season,<br />
            New Style
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-charcoal/75">
            Clean everyday clothing for men and kids, with simple real product photos and a virtual try-on flow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/products?category=Men" className="btn btn-dark">
              Shop Men <ArrowRight size={16} />
            </Link>
            <Link to="/products?category=Kids" className="btn btn-outline">
              Shop Kids
            </Link>
            <Link to={`/fitting-room/${heroProduct.id}`} className="btn btn-copper">
              Try It Now
            </Link>
          </div>
        </div>

        <Link to={`/product/${heroProduct.id}`} className="block border border-ink/10 bg-white p-5 shadow-soft">
          <div className="bg-oat p-4">
            <img src={heroProduct.images[0]} alt={heroProduct.name} className="aspect-[3/4] w-full object-contain" />
          </div>
          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-copper">Featured</p>
              <h2 className="mt-1 font-display text-xl font-semibold uppercase">{heroProduct.name}</h2>
            </div>
            <p className="font-bold">{formatPrice(heroProduct.discountPrice || heroProduct.price)}</p>
          </div>
        </Link>
      </section>

      <section className="border-y border-ink/10 bg-white">
        <div className="wrap grid gap-6 py-6 sm:grid-cols-3">
          {[
            [Truck, "Free shipping", "Orders above $50"],
            [Sparkles, "Try-on ready", "Preview every product"],
            [RotateCcw, "Easy exchange", "7 day size exchange"],
          ].map(([Icon, title, copy]) => (
            <div key={title} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center bg-stonewash text-copper">
                <Icon size={21} />
              </span>
              <div>
                <p className="text-sm font-semibold uppercase">{title}</p>
                <p className="text-xs text-clay/70">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-14">
        <SectionHeader eyebrow="Shop by category" title="Categories" to="/products" />
        <div className="grid gap-5 md:grid-cols-2">
          <CategoryTile title="Men" image={men[2]?.images[0] || heroProduct.images[0]} to="/products?category=Men" />
          <CategoryTile title="Kids" image={kids[0]?.images[0] || products[0].images[0]} to="/products?category=Kids" />
        </div>
      </section>

      <section className="wrap pb-14">
        <SectionHeader eyebrow="New arrivals" title="Featured products" to="/products?sort=newest" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {lineup.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="wrap pb-16">
        <div className="grid items-center gap-6 border border-ink/10 bg-ink p-6 text-stonewash md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="eyebrow text-copper">Virtual fitting room</p>
            <h2 className="mt-2 text-3xl font-semibold uppercase">Try before you buy</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-stonewash/65">
              Upload a reference photo, enter measurements, and preview the selected product.
            </p>
          </div>
          <Link to={`/fitting-room/${heroProduct.id}`} className="btn btn-copper">
            Try It Now
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ eyebrow, title, to }) {
  return (
    <div className="mb-8 flex items-end justify-between border-b border-ink/10 pb-4">
      <div>
        <p className="eyebrow text-copper">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-semibold uppercase">{title}</h2>
      </div>
      <Link to={to} className="hidden text-sm font-semibold uppercase link-underline sm:block">
        View all
      </Link>
    </div>
  );
}

function CategoryTile({ title, image, to }) {
  return (
    <Link to={to} className="group grid overflow-hidden border border-ink/10 bg-white md:grid-cols-[0.8fr_1.2fr]">
      <div className="flex flex-col justify-end p-6">
        <p className="eyebrow text-copper">Shop</p>
        <h3 className="mt-2 text-3xl font-semibold uppercase">{title}</h3>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold uppercase">
          Explore <ArrowRight size={15} className="text-copper transition group-hover:translate-x-1" />
        </span>
      </div>
      <div className="bg-oat p-4">
        <img src={image} alt={title} className="h-80 w-full object-contain transition duration-500 group-hover:scale-[1.02]" />
      </div>
    </Link>
  );
}
