import { useEffect } from "react";
import { useAppDispatch } from "../app/hooks";
import { fetchTodos } from "../features/todos/todosSlice";
import TodosPanel from "../features/todos/TodosPanel";

export default function TodosPage() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchTodos());
  }, [dispatch]);

  return (
    <section className="card">
      <h2 className="card__title">Todos</h2>
      <p className="card__text">Includes an async thunk that loads sample todos.</p>
      <TodosPanel />
    </section>
  );
}
