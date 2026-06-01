import { Link } from "react-router-dom";
import { ArrowRight, Eye, RotateCcw, Sparkles, Truck } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";
import { products } from "../data/products.js";
import { formatPrice } from "../utils/money.js";

export default function Home() {
  const men = products.filter((product) => product.category === "Men");
  const kids = products.filter((product) => product.category === "Kids");
  const heroProduct = men[1] || products[0];
  const secondProduct = kids[0] || products[1] || heroProduct;
  const lineup = products.slice(0, 8);

  return (
    <div className="bg-[#f5f1ea] text-[#282320]">
      <section className="overflow-hidden border-b border-[#282320] bg-[#f5f1ea]">
        <div className="wrap grid items-center gap-10 py-10 md:min-h-[calc(100vh-9.5rem)] md:grid-cols-[0.9fr_1.1fr] md:py-14">
          <div>
            <p className="eyebrow text-[#282320]">URBAN THREADS</p>
            <h1 className="mt-5 max-w-2xl text-5xl font-semibold uppercase leading-[0.95] text-[#282320] md:text-7xl">
              Fresh fits,
              <span className="block text-[#282320]">zero guesswork.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#282320]">
              Shop clean everyday clothing for men and kids, then preview the look in the virtual fitting room before checkout.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products?sort=newest" className="btn bg-[#282320] text-[#f5f1ea] hover:bg-[#282320]">
                Shop New In <ArrowRight size={16} />
              </Link>
              <Link
                to={`/fitting-room/${heroProduct.id}`}
                className="btn border border-[#282320] bg-[#282320] text-[#f5f1ea] shadow-none hover:bg-[#282320] hover:text-[#f5f1ea]"
              >
                Try It On <Eye size={16} />
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 overflow-hidden border border-[#282320]/10 bg-[#f5f1ea]">
              {[
                ["8", "pieces"],
                ["2", "sections"],
                ["7 day", "exchange"],
              ].map(([value, label]) => (
                <div key={label} className="border-r border-[#282320]/10 p-4 last:border-r-0">
                  <p className="text-2xl font-semibold text-[#282320]">{value}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#282320]">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.05fr_0.72fr]">
            <Link
              to={`/product/${heroProduct.id}`}
              className="group flex min-h-[34rem] flex-col justify-between overflow-hidden bg-[#282320] p-5 text-[#f5f1ea] shadow-[0_28px_70px_rgba(21,21,21,0.24)]"
            >
              <div className="flex items-center justify-between">
                <p className="eyebrow text-[#f5f1ea]/75">Featured fit</p>
                <span className="bg-[#f5f1ea] px-4 py-2 text-sm font-bold text-[#282320]">
                  {formatPrice(heroProduct.discountPrice || heroProduct.price)}
                </span>
              </div>
              <div className="my-5 bg-[#f5f1ea] px-6 pt-6">
                <img
                  src={heroProduct.images[0]}
                  alt={heroProduct.name}
                  className="mx-auto h-[28rem] w-full object-contain object-bottom transition duration-500 group-hover:scale-[1.025]"
                />
              </div>
              <div className="flex items-end justify-between gap-5">
                <h2 className="max-w-sm text-2xl font-semibold uppercase leading-tight">{heroProduct.name}</h2>
                <ArrowRight size={22} className="mb-1 shrink-0 transition group-hover:translate-x-1" />
              </div>
            </Link>

            <div className="grid gap-4">
              <Link to={`/product/${secondProduct.id}`} className="group bg-[#282320] p-4 text-[#f5f1ea]">
                <div className="bg-[#f5f1ea] p-4">
                  <img
                    src={secondProduct.images[0]}
                    alt={secondProduct.name}
                    className="h-56 w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f5f1ea]/70">Also trending</p>
                <h3 className="mt-1 text-base font-semibold uppercase leading-tight">{secondProduct.name}</h3>
              </Link>

              <div className="flex min-h-44 flex-col justify-between bg-[#282320] p-5 text-[#f5f1ea]">
                <p className="eyebrow text-[#f5f1ea]/65">Virtual fitting</p>
                <div>
                  <p className="text-2xl font-semibold uppercase leading-tight">See the piece before checkout.</p>
                  <Link
                    to={`/fitting-room/${heroProduct.id}`}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em]"
                  >
                    Start fitting <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              <div className="hidden bg-[#282320] p-5 text-[#f5f1ea] md:block">
                <p className="eyebrow text-[#f5f1ea]/70">Color story</p>
                <p className="mt-3 text-xl font-semibold uppercase leading-tight">Ink and ivory.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#282320] bg-[#282320] text-[#f5f1ea]">
        <div className="wrap grid gap-5 py-6 sm:grid-cols-3">
          {[
            [Truck, "Free shipping", "Orders above $50"],
            [Sparkles, "Try-on ready", "Preview the fit"],
            [RotateCcw, "Easy exchange", "7 day size exchange"],
          ].map(([Icon, title, copy]) => (
            <div key={title} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center bg-[#f5f1ea] text-[#282320]">
                <Icon size={21} />
              </span>
              <div>
                <p className="text-sm font-semibold uppercase">{title}</p>
                <p className="text-xs text-[#f5f1ea]/60">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-14 md:py-16">
        <div className="mb-8 flex items-end justify-between border-b border-[#282320] pb-4">
          <div>
            <p className="eyebrow text-[#282320]">Shop by category</p>
            <h2 className="mt-2 text-3xl font-semibold uppercase">Find your section</h2>
          </div>
          <Link to="/products" className="hidden text-sm font-semibold uppercase link-underline sm:block">
            View all
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <CategoryTile
            title="Men"
            image={men[2]?.images[0] || heroProduct.images[0]}
            to="/products?category=Men"
          />
          <CategoryTile
            title="Kids"
            image={kids[0]?.images[0] || products[0].images[0]}
            to="/products?category=Kids"
          />
        </div>
      </section>

      <section className="wrap pb-14">
        <SectionHeader eyebrow="New arrivals" title="Featured products" to="/products?sort=newest" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {lineup.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="wrap pb-16">
        <div className="grid items-center gap-6 bg-[#282320] p-6 text-[#f5f1ea] md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <p className="eyebrow text-[#f5f1ea]/70">Virtual fitting room</p>
            <h2 className="mt-2 text-3xl font-semibold uppercase">Try before you buy</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#f5f1ea]/65">
              Choose the piece first, then preview the selected product before it reaches your cart.
            </p>
          </div>
          <Link to={`/fitting-room/${heroProduct.id}`} className="btn bg-[#282320] text-[#f5f1ea] hover:bg-[#f5f1ea] hover:text-[#282320]">
            Try It Now
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ eyebrow, title, to }) {
  return (
    <div className="mb-8 flex items-end justify-between border-b border-[#282320] pb-4">
      <div>
        <p className="eyebrow text-[#282320]">{eyebrow}</p>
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
    <Link
      to={to}
      className="group grid overflow-hidden bg-[#282320] text-[#f5f1ea] shadow-[0_18px_50px_rgba(21,21,21,0.12)] md:grid-cols-[0.85fr_1.15fr]"
    >
      <div className="flex flex-col justify-end p-6">
        <p className="eyebrow text-[#f5f1ea]/75">Shop</p>
        <h3 className="mt-2 text-3xl font-semibold uppercase">{title}</h3>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold uppercase">
          Explore <ArrowRight size={15} className="transition group-hover:translate-x-1" />
        </span>
      </div>
      <div className="bg-[#f5f1ea] p-4">
        <img src={image} alt={title} className="h-80 w-full object-contain transition duration-500 group-hover:scale-[1.02]" />
      </div>
    </Link>
  );
}
