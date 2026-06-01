import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="wrap py-32 text-center">
      <p className="font-display text-7xl font-extrabold text-copper">404</p>
      <h1 className="mt-4 text-3xl font-extrabold uppercase">Page not found</h1>
      <p className="mt-2 text-clay/70">The piece you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-dark mt-6">Back home</Link>
    </div>
  );
}
