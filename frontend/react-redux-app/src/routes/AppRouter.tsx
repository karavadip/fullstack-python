import { NavLink, Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import CounterPage from "../pages/CounterPage";
import TodosPage from "../pages/TodosPage";
import NotFound from "../pages/NotFound";

export default function AppRouter() {
  const linkClass = ({ isActive }: { isActive: boolean }): string =>
    isActive ? "nav__link is-active" : "nav__link";

  return (
    <div className="app">
      <header className="app__header">
        <nav className="nav">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/counter" className={linkClass}>
            Counter
          </NavLink>

          <NavLink to="/todos" className={linkClass}>
            Todos
          </NavLink>
        </nav>
      </header>

      <main className="app__main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/counter" element={<CounterPage />} />
          <Route path="/todos" element={<TodosPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
