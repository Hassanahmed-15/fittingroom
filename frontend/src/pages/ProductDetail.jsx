import { Minus, Plus, RotateCcw, Ruler, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { useCart } from "../context/CartContext.jsx";
import { products } from "../data/products.js";
import { formatPrice } from "../utils/money.js";

const colorValue = {
  White: "#f8f5ef",
  Black: "#151515",
  Blue: "#315f93",
  Red: "#b93f39",
  Grey: "#9c9a93",
  Beige: "#cdbb9f",
};

export default function ProductDetail() {
  const { id } = useParams();
  const product = products.find((item) => item.id === id);
  const { addToCart } = useCart();
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product?.colors[0] || "");
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <section className="wrap py-24 text-center">
        <h1 className="text-4xl font-extrabold uppercase">Product not found</h1>
        <Link to="/products" className="btn btn-dark mt-6">Back to products</Link>
      </section>
    );
  }

  const activePrice = product.discountPrice || product.price;
  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  const handleCart = () => {
    addToCart({
      ...product,
      selectedColor,
      selectedSize,
      quantity,
    });
  };

  return (
    <div className="bg-stonewash">
      <section className="wrap py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="grid gap-4 md:grid-cols-[92px_1fr]">
            <div className="order-2 flex gap-3 overflow-x-auto md:order-1 md:flex-col md:overflow-visible">
              {product.images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setImageIndex(index)}
                  className={`h-24 w-20 shrink-0 border bg-oat p-1 transition md:h-28 md:w-full ${
                    imageIndex === index ? "border-copper" : "border-ink/10 hover:border-ink/35"
                  }`}
                >
                  <img src={image} alt={`${product.name} view ${index + 1}`} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>

            <div className="order-1 border border-ink/10 bg-oat p-3 shadow-soft md:order-2">
              <img
                src={product.images[imageIndex]}
                alt={product.name}
                className="aspect-[3/4] w-full object-contain object-center"
              />
            </div>
          </div>

          <div className="lg:pl-4">
            <p className="eyebrow text-copper">{product.category} / {product.subcategory}</p>
            <h1 className="mt-3 text-5xl font-extrabold uppercase leading-[0.95] md:text-6xl">
              {product.name}
            </h1>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl font-extrabold text-ink">{formatPrice(activePrice)}</span>
              {product.discountPrice && (
                <span className="text-lg font-semibold text-clay/55 line-through">{formatPrice(product.price)}</span>
              )}
            </div>

            <p className="mt-6 max-w-xl text-base leading-7 text-charcoal/75">
              {product.description}
            </p>

            <div className="mt-8 border-y border-ink/10 py-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="eyebrow text-clay">Size</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-clay/70">
                    <Ruler size={14} /> Size guide
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 border px-4 py-3 text-sm font-extrabold uppercase transition ${
                        selectedSize === size
                          ? "border-ink bg-ink text-stonewash"
                          : "border-ink/15 bg-white text-ink hover:border-copper"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <span className="eyebrow text-clay">Color</span>
                <div className="mt-3 flex flex-wrap gap-3">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`flex items-center gap-2 border px-3 py-2 text-sm font-bold transition ${
                        selectedColor === color ? "border-ink bg-white" : "border-ink/15 hover:border-copper"
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-ink/15"
                        style={{ backgroundColor: colorValue[color] || color }}
                      />
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <span className="eyebrow text-clay">Quantity</span>
                <div className="mt-3 flex w-36 items-center justify-between border border-ink/20 bg-white">
                  <button type="button" className="grid h-11 w-11 place-items-center hover:bg-ink hover:text-stonewash" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                    <Minus size={16} />
                  </button>
                  <span className="font-extrabold">{quantity}</span>
                  <button type="button" className="grid h-11 w-11 place-items-center hover:bg-ink hover:text-stonewash" onClick={() => setQuantity((value) => value + 1)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={handleCart} className="btn btn-dark w-full">
                <ShoppingBag size={17} /> Add to Cart
              </button>
              <Link to={`/fitting-room/${product.id}`} className="btn btn-copper w-full">
                <Sparkles size={17} /> Try It Now
              </Link>
            </div>

            <div className="mt-8 grid gap-3 text-sm text-charcoal/75 sm:grid-cols-2">
              <Info icon={<Truck size={18} />} title="Delivery" copy="Nationwide delivery in 3 to 5 working days." />
              <Info icon={<RotateCcw size={18} />} title="Returns" copy="Easy exchange within 7 days on unworn items." />
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap border-t border-ink/10 py-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="eyebrow text-copper">Complete the edit</p>
              <h2 className="mt-2 text-3xl font-extrabold uppercase">Related products</h2>
            </div>
            <Link to={`/products?category=${product.category}`} className="hidden text-sm font-bold uppercase tracking-wide link-underline sm:block">
              View {product.category}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Info({ icon, title, copy }) {
  return (
    <div className="border border-ink/10 bg-white p-4">
      <div className="flex items-center gap-2 font-extrabold uppercase text-ink">
        <span className="text-copper">{icon}</span>
        {title}
      </div>
      <p className="mt-2 text-sm leading-6 text-clay/75">{copy}</p>
    </div>
  );
}
