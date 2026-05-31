import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { products } from "../data/products.js";
import { formatPrice } from "../utils/money.js";

const categories = ["All", "Men", "Kids"];
const sortOptions = [
  ["newest", "Newest"],
  ["low-high", "Price: Low to High"],
  ["high-low", "Price: High to Low"],
  ["sale", "Sale"],
];

export default function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const sortParam = searchParams.get("sort") || "newest";
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [selectedSubcategory, setSelectedSubcategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(60);
  const [manualSortBy, setManualSortBy] = useState("");
  const sortBy = manualSortBy || sortParam;

  const filters = useMemo(() => {
    const sizes = ["All", ...new Set(products.flatMap((product) => product.sizes))];
    const colors = ["All", ...new Set(products.flatMap((product) => product.colors))];
    const subcategories = ["All", ...new Set(products.map((product) => product.subcategory))];
    return { sizes, colors, subcategories };
  }, []);

  const filtered = useMemo(() => {
    const visible = products.filter((product) => {
      const price = product.discountPrice || product.price;
      const categoryMatch = category === "All" || product.category === category;
      const sizeMatch = selectedSize === "All" || product.sizes.includes(selectedSize);
      const colorMatch = selectedColor === "All" || product.colors.includes(selectedColor);
      const subcategoryMatch = selectedSubcategory === "All" || product.subcategory === selectedSubcategory;
      return categoryMatch && sizeMatch && colorMatch && subcategoryMatch && price <= maxPrice;
    });

    return [...visible].sort((a, b) => {
      const priceA = a.discountPrice || a.price;
      const priceB = b.discountPrice || b.price;
      if (sortBy === "low-high") return priceA - priceB;
      if (sortBy === "high-low") return priceB - priceA;
      if (sortBy === "sale") return Number(b.isSale) - Number(a.isSale);
      return Number(b.isNew) - Number(a.isNew);
    });
  }, [category, maxPrice, selectedColor, selectedSize, selectedSubcategory, sortBy]);

  return (
    <div className="bg-stonewash">
      <section className="border-b border-ink/10 bg-ink py-14 text-stonewash">
        <div className="wrap">
          <p className="eyebrow text-copper">URBAN THREADS store</p>
          <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="max-w-3xl text-5xl font-extrabold uppercase leading-[0.95] md:text-7xl">
                Clean fits.<br />
                Real product shots.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-6 text-stonewash/60">
                Browse clean men and kids essentials with simple product photography and a focused fitting-room experience.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <Link
                  key={item}
                  to={item === "All" ? "/products" : `/products?category=${item}`}
                  className={`btn px-4 py-3 text-[0.68rem] ${
                    category === item ? "btn-copper" : "btn-outline-light"
                  }`}
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-10">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit border border-ink/10 bg-white p-5 shadow-soft">
            <div className="mb-5 flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-copper" />
              <h2 className="font-display text-lg font-bold uppercase">Filters</h2>
            </div>

            <FilterSelect label="Type" value={selectedSubcategory} onChange={setSelectedSubcategory} options={filters.subcategories} />
            <FilterSelect label="Size" value={selectedSize} onChange={setSelectedSize} options={filters.sizes} />
            <FilterSelect label="Color" value={selectedColor} onChange={setSelectedColor} options={filters.colors} />

            <label className="mt-5 block">
              <span className="eyebrow text-clay">Max price</span>
              <input
                type="range"
                min="10"
                max="60"
                step="1"
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="mt-4 w-full accent-copper"
              />
              <span className="mt-2 block text-sm font-bold">{formatPrice(maxPrice)}</span>
            </label>
          </aside>

          <div>
            <div className="mb-6 flex flex-col gap-3 border-b border-ink/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-clay">
                  {filtered.length} styles found
                </p>
                <p className="mt-1 text-sm text-charcoal/65">
                  {category === "All" ? "Showing all categories" : `Showing ${category}`}
                </p>
              </div>
              <select value={sortBy} onChange={(event) => setManualSortBy(event.target.value)} className="field max-w-xs">
                {sortOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
                {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            ) : (
              <div className="border border-ink/10 bg-white p-10 text-center">
                <h3 className="font-display text-2xl font-bold uppercase">No products found</h3>
                <p className="mt-2 text-clay/70">Reset one filter and the collection will come back.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="mt-5 block first:mt-0">
      <span className="eyebrow text-clay">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="field mt-2">
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
