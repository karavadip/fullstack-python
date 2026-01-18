import CounterPanel from "../features/counter/CounterPanel";
 
export default function CounterPage() {
  return (
    <section className="card">
      <h2 className="card__title">Counter</h2>
      <p className="card__text">Redux state lives in <code>counterSlice</code>.</p>
      <CounterPanel />
    </section>
  );
}
