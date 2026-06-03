import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Loader2, Ruler, Sparkles, Upload } from "lucide-react";
import { products } from "../data/products.js";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/money.js";
import { requestTryOn } from "../api/tryon.js";

const steps = ["Upload", "Measure", "Preview"];

function getTryOnCategory(product) {
  const subcategory = product.subcategory.toLowerCase();
  if (subcategory.includes("bottom") || subcategory.includes("jogger")) return "bottoms";
  if (subcategory.includes("dress") || subcategory.includes("set")) return "one-pieces";
  return "tops";
}

function getGarmentImage(product) {
  return product.images[1] || product.images[0];
}

export default function FittingRoom() {
  const { id } = useParams();
  const product = products.find((item) => item.id === id) || products[0];
  const { addToCart } = useCart();
  const garmentImage = getGarmentImage(product);
  const garmentPhotoType = product.images[1] ? "flat-lay" : "model";

  const [step, setStep] = useState(0);
  const [photoName, setPhotoName] = useState("");
  const [preview, setPreview] = useState("");
  const [measurements, setMeasurements] = useState({ height: "", weight: "", chest: "", waist: "" });
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);

  // Try-on generation state. A real FASHN run takes ~5-17s, so we surface
  // loading and error states rather than assuming an instant result.
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [resultUrl, setResultUrl] = useState("");

  const onUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const setMeasurement = (key) => (event) => {
    setMeasurements((previous) => ({ ...previous, [key]: event.target.value }));
  };

  const canNext = step === 0 ? Boolean(photoName) : step === 1 ? measurements.height && measurements.weight : true;

  // Call the backend (FASHN) with the uploaded photo + selected garment, then
  // advance to the preview step on success.
  const handleGenerate = async () => {
    if (generating) return;
    setError("");
    setGenerating(true);
    try {
      const imageUrl = await requestTryOn({
        modelImage: preview, // user photo, already a base64 data URI
        garmentImage, // local product asset -> inlined by the client
        category: getTryOnCategory(product),
        garmentPhotoType,
        mode: "balanced",
      });
      setResultUrl(imageUrl);
      setStep(2);
    } catch (err) {
      setError(err.message || "Something went wrong generating your try-on.");
    } finally {
      setGenerating(false);
    }
  };

  const handleNext = () => {
    if (!canNext) return;
    if (step === 1) {
      handleGenerate();
      return;
    }
    setStep((current) => current + 1);
  };

  const handleAddToCart = () => {
    addToCart({
      ...product,
      selectedColor: product.colors[0],
      selectedSize,
      quantity: 1,
    });
  };

  return (
    <div className="bg-stonewash">
      <section className="wrap py-10 md:py-14">
        <Link to={`/product/${product.id}`} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-clay hover:text-copper">
          <ArrowLeft size={16} /> Back to product
        </Link>

        <div className="mt-7 grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="eyebrow text-copper">Try It Now</p>
            <h1 className="mt-3 text-5xl font-extrabold uppercase leading-[0.95] md:text-7xl">
              Virtual fitting room
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-charcoal/70">
              Upload your reference photo, add measurements, and generate a clean outfit preview for the selected product.
            </p>
          </div>
          <div className="border border-ink/10 bg-white px-5 py-4">
            <p className="eyebrow text-clay">Trying</p>
            <p className="mt-1 font-display text-lg font-bold uppercase">{product.name}</p>
            <p className="mt-1 text-sm font-extrabold text-copper">
              {formatPrice(product.discountPrice || product.price)}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-2">
          {steps.map((label, index) => (
            <div key={label}>
              <div className={`h-1.5 ${index <= step ? "bg-copper" : "bg-ink/12"}`} />
              <p className={`mt-2 text-[0.68rem] font-extrabold uppercase tracking-[0.2em] ${index <= step ? "text-copper" : "text-clay/45"}`}>
                0{index + 1} {label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.95fr]">
          <div className="border border-ink/10 bg-white p-4 shadow-soft">
            {step === 2 && resultUrl ? (
              <TryOnPreview resultUrl={resultUrl} product={product} garmentImage={garmentImage} />
            ) : preview ? (
              <ReferencePreview preview={preview} garmentImage={garmentImage} product={product} />
            ) : (
              <div className="bg-oat p-4">
                <img src={garmentImage} alt={product.name} className="aspect-[3/4] w-full object-contain object-center" />
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Garment", product.subcategory],
                ["Color", product.colors[0]],
                ["Preview", step === 2 ? "Ready" : "Pending"],
              ].map(([label, value]) => (
                <div key={label} className="border border-ink/10 p-4">
                  <p className="eyebrow text-clay">{label}</p>
                  <p className="mt-1 font-bold">{value}</p>
                </div>
              ))}
            </div>

            {step === 2 && (
              <div className="mt-4 border border-copper/30 bg-copper/10 p-5">
                <div className="flex items-start gap-3">
                  <Sparkles size={22} className="mt-0.5 text-copper" />
                  <div>
                    <h2 className="font-display text-xl font-bold uppercase">Try-on preview ready</h2>
                    <p className="mt-2 text-sm leading-6 text-clay/80">
                      Preview ready. Check the selected size below, then add the item to cart.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border border-ink/10 bg-white p-6 shadow-soft">
            {step === 0 && (
              <div>
                <p className="eyebrow text-copper">Step 01</p>
                <h2 className="mt-2 text-3xl font-extrabold uppercase">Upload reference</h2>
                <p className="mt-3 text-sm leading-6 text-clay/75">
                  Use a clear full-body reference photo. You can replace it anytime before generating the preview.
                </p>

                <label className="mt-7 flex min-h-64 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-ink/20 bg-stonewash text-center transition hover:border-copper">
                  {preview ? (
                    <img src={preview} alt="Uploaded reference" className="max-h-72 w-full object-contain p-4" />
                  ) : (
                    <Upload className="text-copper" size={30} />
                  )}
                  <span className="mt-3 font-display text-xl font-bold uppercase">
                    {photoName ? "Replace photo" : "Click to upload"}
                  </span>
                  <span className="mt-1 max-w-xs text-sm text-clay/70">{photoName || "JPG or PNG reference photo"}</span>
                  <input type="file" accept="image/*" onChange={onUpload} className="hidden" />
                </label>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="eyebrow text-copper">Step 02</p>
                <h2 className="mt-2 text-3xl font-extrabold uppercase">Measurements</h2>
                <p className="mt-3 text-sm leading-6 text-clay/75">
                  Height and weight are required; chest and waist make the estimate sharper.
                </p>
                <div className="mt-7 grid grid-cols-2 gap-4">
                  <Field label="Height (cm)" value={measurements.height} onChange={setMeasurement("height")} placeholder="170" />
                  <Field label="Weight (kg)" value={measurements.weight} onChange={setMeasurement("weight")} placeholder="70" />
                  <Field label="Chest (cm)" value={measurements.chest} onChange={setMeasurement("chest")} placeholder="95" />
                  <Field label="Waist (cm)" value={measurements.waist} onChange={setMeasurement("waist")} placeholder="80" />
                </div>

                {generating && (
                  <div className="mt-6 flex items-center gap-3 border border-copper/30 bg-copper/10 p-4 text-sm font-bold text-copper">
                    <Loader2 size={18} className="animate-spin" />
                    Generating your try-on… this usually takes 5–17 seconds.
                  </div>
                )}
                {error && (
                  <div className="mt-6 border border-red-300 bg-red-50 p-4 text-sm font-bold text-red-700">
                    {error}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="eyebrow text-copper">Step 03</p>
                <h2 className="mt-2 text-3xl font-extrabold uppercase">Fit summary</h2>
                <div className="mt-7 grid gap-3 text-sm">
                  {[
                    ["Product", product.name],
                    ["Reference", photoName],
                    ["Height", measurements.height && `${measurements.height} cm`],
                    ["Weight", measurements.weight && `${measurements.weight} kg`],
                    ["Chest", measurements.chest && `${measurements.chest} cm`],
                    ["Waist", measurements.waist && `${measurements.waist} cm`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 border-b border-ink/10 pb-3">
                      <span className="text-clay/70">{label}</span>
                      <span className="text-right font-bold">{value || "-"}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-7">
                  <span className="eyebrow text-clay">Recommended size</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-12 border px-4 py-3 text-sm font-extrabold uppercase transition ${
                          selectedSize === size ? "border-ink bg-ink text-stonewash" : "border-ink/15 hover:border-copper"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="button" onClick={handleAddToCart} className="btn btn-copper mt-7 w-full">
                  <Check size={16} /> Looks good, add to cart
                </button>
              </div>
            )}

            <div className="mt-8 flex gap-3">
              {step > 0 && (
                <button type="button" onClick={() => setStep((current) => current - 1)} className="btn btn-outline flex-1">
                  Back
                </button>
              )}
              {step < 2 && (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canNext || generating}
                  className="btn btn-dark flex-1 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {step === 1 ? (
                    generating ? (
                      <><Loader2 size={16} className="animate-spin" /> Generating…</>
                    ) : (
                      <><Ruler size={16} /> Generate Preview</>
                    )
                  ) : (
                    "Continue"
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function TryOnPreview({ resultUrl, product, garmentImage }) {
  return (
    <div className="grid gap-4 bg-stonewash p-4 sm:grid-cols-[1fr_0.72fr]">
      <div className="relative overflow-hidden bg-white">
        <img src={resultUrl} alt="Generated virtual try-on" className="aspect-[3/4] w-full object-contain p-3" />
        <div className="absolute left-3 top-3 bg-ink px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-stonewash">
          Try-on
        </div>
      </div>
      <div className="flex flex-col justify-between bg-oat p-4">
        <div>
          <p className="eyebrow text-copper">Selected outfit</p>
          <h3 className="mt-2 font-display text-xl font-black uppercase">{product.name}</h3>
        </div>
        <img src={garmentImage} alt={product.name} className="my-4 aspect-[3/4] w-full object-contain" />
        <p className="text-sm font-bold text-clay/80">
          Your photo wearing {product.name}, generated by the virtual try-on.
        </p>
      </div>
    </div>
  );
}

function ReferencePreview({ preview, garmentImage, product }) {
  return (
    <div className="grid gap-4 bg-stonewash p-4 sm:grid-cols-[1fr_0.72fr]">
      <div className="relative overflow-hidden bg-white">
        <img src={preview} alt="Uploaded reference" className="aspect-[3/4] w-full object-contain p-3" />
        <div className="absolute left-3 top-3 bg-ink px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-stonewash">
          Reference
        </div>
      </div>
      <div className="flex flex-col justify-between bg-oat p-4">
        <div>
          <p className="eyebrow text-copper">Selected garment</p>
          <h3 className="mt-2 font-display text-xl font-black uppercase">{product.name}</h3>
        </div>
        <img src={garmentImage} alt={product.name} className="my-4 aspect-[3/4] w-full object-contain" />
        <p className="text-sm font-bold text-clay/80">
          This is your uploaded photo before the AI try-on result is ready.
        </p>
      </div>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="eyebrow text-clay">{label}</span>
      <input type="number" className="field mt-2" {...props} />
    </label>
  );
}
