import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="card">
      <h2 className="card__title">Home</h2>
      <p className="card__text">
        This is a simple routing-based layout. Use the nav links above, or jump directly:
      </p>

      <div className="stack">
        <Link className="button" to="/counter">Go to Counter</Link>
        <Link className="button button--secondary" to="/todos">Go to Todos</Link>
      </div>
    </section>
  );
}
