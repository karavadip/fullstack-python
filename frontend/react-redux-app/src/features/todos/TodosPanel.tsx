import { useState, useReducer } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { createTodoAsync,  removeTodo, updateTodoAsync, todosSelectors, deleteTodoAsync, editReducer, type EditState } from "./todosSlice";

// Helper function to format UTC timestamp to Texas Time (Central Time)
const formatUTCtoTexasTime = (utcDateString: string): string => {
  // Parse the date string explicitly as UTC
  const date = new Date(utcDateString + (utcDateString.includes('Z') ? '' : 'Z'));
  
  // Format using America/Chicago timezone (Texas Central Time)
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).format(date);
};

export default function TodosPanel() {
  const items = useAppSelector((state) => todosSelectors.selectAll(state));
  const status = useAppSelector((s) => s.todos.status);
  const error = useAppSelector((s) => s.todos.error);
  const dispatch = useAppDispatch();
  const [text, setText] = useState<string>("");
  const [editState, editDispatch] = useReducer(editReducer, {
    editId: null,
    editText: "",
    pendingDone: {},
  });

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    dispatch(createTodoAsync(trimmed));
    setText("");
  };
  
  const onEdit = (currentText: string, id: number) => {
    editDispatch({ type: "START_EDIT", id, text: currentText });
  }

  const onSave = (id: number, newText: string, done: boolean) => {
    const trimmed = newText.trim();
    if (!trimmed) return;
    dispatch(updateTodoAsync({ id, title: trimmed, is_done: done }));
    editDispatch({ type: "RESET" });
  }

  const onToggleDone = (id: number, title: string, currentDone: boolean) => {
    editDispatch({ type: "TOGGLE_DONE", id, currentDone });
    onSave(id, title, !currentDone);
  }

  const onEditOrSave = (id: number, title: string) => {
    if (editState.editId === id) {
      onSave(id, editState.editText, editState.pendingDone[id] !== undefined ? editState.pendingDone[id] : false);
    } else {
      onEdit(title, id);
    }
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

      {status === "failed" && <p className="error">Error: {error}</p>}

      {items.length > 0 && (
        <table className="todos-table" style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ccc" }}>
              <th style={{ textAlign: "left", padding: "10px" }}>Done</th>
              <th style={{ textAlign: "left", padding: "10px" }}>Title</th>
              <th style={{ textAlign: "left", padding: "10px" }}>Created</th>
              <th style={{ textAlign: "left", padding: "10px" }}>Updated</th>
              <th style={{ textAlign: "left", padding: "10px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: "10px" }}>
                  <input
                    type="checkbox"
                    checked={editState.pendingDone[t.id] !== undefined ? editState.pendingDone[t.id] : t.done}
                    onChange={() => {
                      onToggleDone(t.id, editState.editText || t.title, t.done);
                    }}
                  />
                </td>
                <td style={{ padding: "10px" }}>
                  {editState.editId !== t.id ? (
                    <span style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.title}</span>
                  ) : (
                    <input
                      className="input input--grow"
                      type="text"
                      value={editState.editText}
                      onChange={(e) => editDispatch({ type: "UPDATE_TEXT", text: e.target.value })}
                    />
                  )}
                </td>
                <td style={{ padding: "10px", fontSize: "0.9em", opacity: 0.7 }}>
                  {formatUTCtoTexasTime(t.created_at)}
                </td>
                <td style={{ padding: "10px", fontSize: "0.9em", opacity: 0.7 }}>
                  {formatUTCtoTexasTime(t.updated_at)}
                </td>
                <td style={{ padding: "10px" }}>
                  <button className="button button--primary" onClick={() => onEditOrSave(t.id, t.title)}>
                    {editState.editId === t.id ? "Save" : "Edit"}
                  </button>
                  {editState.editId !== t.id && editState.pendingDone[t.id] !== undefined && (
                    <button className="button button--primary" onClick={() => onSave(t.id, t.title, editState.pendingDone[t.id])}>
                      Save
                    </button>
                  )}
                  <button className="button button--danger" onClick={() => dispatch(deleteTodoAsync(t.id))}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
