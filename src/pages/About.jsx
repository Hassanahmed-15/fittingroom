import { Link } from "react-router-dom";

export default function About() {
  return (
    <div>
      <section className="bg-ink py-20 text-stonewash">
        <div className="wrap">
          <p className="eyebrow text-copper">Our story</p>
          <h1 className="mt-3 max-w-2xl text-5xl font-extrabold uppercase leading-[0.95]">
            Honest clothes for<br /><span className="text-copper">real life.</span>
          </h1>
        </div>
      </section>
      <div className="wrap grid gap-10 py-16 md:grid-cols-2">
        <p className="text-lg leading-8 text-charcoal/80">
          Urban Threads started with a simple idea: clothing that looks good, feels good, and doesn't pretend to be
          something it isn't. We shoot every piece on real people so you see exactly how it sits before it ever
          reaches you.
        </p>
        <p className="text-lg leading-8 text-charcoal/80">
          From kids' everyday staples to men's smart essentials, every item is chosen for fabric, fit, and longevity.
          And with our virtual fitting room, you can preview the fit on yourself — no guesswork, fewer returns.
        </p>
      </div>
      <div className="wrap pb-20">
        <Link to="/products" className="btn btn-dark">Shop the collection</Link>
      </div>
    </div>
  );
}
