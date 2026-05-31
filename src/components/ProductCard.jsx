import { ShoppingBag, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/money.js";

const colorValue = {
  White: "#f8f5ef",
  Black: "#151515",
  Blue: "#315f93",
  Red: "#b93f39",
  Grey: "#9c9a93",
  Beige: "#cdbb9f",
};

export default function ProductCard({ product }) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const { addToCart } = useCart();
  const activePrice = product.discountPrice || product.price;

  const handleAddToCart = () => {
    addToCart({
      ...product,
      selectedColor,
      selectedSize,
      quantity: 1,
    });
  };

  return (
    <article className="group flex h-full flex-col bg-stonewash">
      <Link to={`/product/${product.id}`} className="pcard-img block border border-ink/10">
        <div className="absolute left-3 top-3 z-10 flex gap-2">
          {product.isNew && (
            <span className="bg-ink px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-stonewash">
              New
            </span>
          )}
          {product.isSale && (
            <span className="bg-copper px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-white">
              Sale
            </span>
          )}
        </div>
        <img src={product.images[0]} alt={product.name} loading="lazy" />
      </Link>

      <div className="flex flex-1 flex-col border-x border-b border-ink/10 bg-white p-4 transition group-hover:shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.22em] text-clay/70">
              {product.category} / {product.subcategory}
            </p>
            <Link to={`/product/${product.id}`} className="mt-2 block">
              <h3 className="font-display text-base font-semibold uppercase leading-tight text-ink transition group-hover:text-copper">
                {product.name}
              </h3>
            </Link>
          </div>
          <Link
            to={`/fitting-room/${product.id}`}
            className="grid h-10 w-10 shrink-0 place-items-center border border-ink/15 text-copper transition hover:border-copper hover:bg-copper hover:text-white"
            aria-label={`Try ${product.name}`}
            title="Try It Now"
          >
            <Sparkles size={17} />
          </Link>
        </div>

        <div className="mt-4 flex items-center gap-2">
          {product.colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              className={`h-5 w-5 rounded-full border transition ${
                selectedColor === color ? "border-ink ring-2 ring-copper/35" : "border-ink/20"
              }`}
              style={{ backgroundColor: colorValue[color] || color }}
              title={color}
              aria-label={color}
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {product.sizes.slice(0, 4).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={`min-w-9 border px-2.5 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wide transition ${
                selectedSize === size
                  ? "border-ink bg-ink text-stonewash"
                  : "border-ink/15 text-clay hover:border-ink"
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-ink">{formatPrice(activePrice)}</span>
            {product.discountPrice && (
              <span className="text-sm font-semibold text-clay/55 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="mt-4 grid gap-2">
            <button type="button" onClick={handleAddToCart} className="btn btn-dark px-3 py-3 text-[0.68rem]">
              <ShoppingBag size={15} />
              Add
            </button>
            <Link to={`/fitting-room/${product.id}`} className="btn btn-outline px-3 py-3 text-[0.68rem]">
              Try It Now
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
