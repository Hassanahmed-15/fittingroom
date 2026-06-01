import { Link } from "react-router-dom";

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3" aria-label="URBAN THREADS home">
      <span className={`logo-mark ${light ? "text-stonewash" : "text-ink"}`}>UT</span>
      <span className="grid leading-none">
        <span className={`font-display text-lg font-semibold uppercase tracking-normal ${light ? "text-stonewash" : "text-ink"}`}>
          Urban Threads
        </span>
        <span className={`mt-1 text-[0.58rem] font-bold uppercase tracking-[0.36em] ${light ? "text-stonewash/55" : "text-clay/65"}`}>
          Ready to try
        </span>
      </span>
    </Link>
  );
}
