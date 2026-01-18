import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { createTodoAsync, clearTodos, fetchTodos, removeTodo, toggleTodo, updateTodoAsync } from "./todosSlice";

export default function TodosPanel() {
  const { items, status, error } = useAppSelector((s) => s.todos);
  const dispatch = useAppDispatch();
  const [text, setText] = useState<string>("");
  const [editText, setEditText] = useState<string>("");
  const [editId, setEditId] = useState<number | null>(null);
  const [showSave, setShowSave] = useState<boolean>(false);

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    dispatch(createTodoAsync(trimmed));
    setText("");
  };
    const onEdit = (currentText: string, id) =>   {
        
    setEditText(currentText);
    setEditId(id);

    setShowSave(true);
  }

  const onSave = (id: number, newText: string, done: boolean) => {
    const trimmed = newText.trim();
    setShowSave(false);
    if (!trimmed) return;
    dispatch(updateTodoAsync({ id, title: trimmed, is_done: done }));
  }
  return (
    <div className="panel">
      <form onSubmit={onAdd} className="row">
        <input
          className="input input--grow"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a todo..."
        />
        <button className="button" type="submit">Add</button>
      </form>

      <div className="row">
        <button
          className="button"
          onClick={() => dispatch(fetchTodos())}
          disabled={status === "loading"}
        >
          {status === "loading" ? "Loading..." : "Load sample (async)"}
        </button>
        <button className="button button--secondary" onClick={() => dispatch(clearTodos())}>
          Clear
        </button>
      </div>

      {status === "failed" && <p className="error">Error: {error}</p>}

      <ul className="list">
        {items.map((t) => (
          <li key={t.id} className="list__item">
            <label className="todo">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => dispatch(toggleTodo(t.id))}
              />
              {editId !== t.id && 
              <>
                <span className={t.done ? "todo__text is-done" : "todo__text"}>{t.title}</span>
                <button className="todo__button" onClick={() => t.done ? onSave(t.id, t.title, t.done) : onSave(t.id, t.title, !t.done)}>
                {t.done ? "Undo" : "Done"}
              </button>
              </>}
            <button onClick={() => editId === t.id ? onSave(t.id, editText, t.done) : onEdit(t.title, t.id)}> 
                { editId === t.id ? "Save" : "Edit"}</button>
                
            {showSave && editId === t.id && <>
                <input type="text"  value={editText}
                     onChange={(e) => setEditText(e.target.value)} />
            </>}
            </label>

            <button className="button button--danger" onClick={() => dispatch(removeTodo(t.id))}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
