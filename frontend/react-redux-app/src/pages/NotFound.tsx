import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="card">
      <h2 className="card__title">404</h2>
      <p className="card__text">That page doesn’t exist.</p>
      <Link className="button" to="/">Back home</Link>
    </section>
  );
}
