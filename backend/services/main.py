from __future__ import annotations

import sqlite3
from typing import Optional, List
from fastapi import FastAPI
from pydantic import BaseModel

from fastapi.middleware.cors import CORSMiddleware

DB_PATH = "../db/todos.db"

app = FastAPI(title="Todos API")

# Enable CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ---------- Models ----------
class TodoOut(BaseModel):
    id: int
    title: str
    is_done: bool
    created_at: str
    updated_at: str

class TodoCreate(BaseModel):
    title: str
    is_done: Optional[bool] = False
class TodoUpdate(BaseModel):
    title: Optional[str] = None
    is_done: Optional[bool] = None
    id: int


# ---------- DB Helpers ----------
def get_conn() -> sqlite3.Connection:
    """
    check_same_thread=False lets FastAPI handle requests across threads safely
    for this simple use-case (per-request connection).
    """
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def row_to_todo(row: sqlite3.Row) -> TodoOut:
    return TodoOut(
        id=row["id"],
        title=row["title"],
        is_done=bool(row["is_done"]),
        created_at=row["created_at"],
        updated_at=row["updated_at"] or row["created_at"],
    )


# ---------- Endpoints ----------
#get all todos with optional filtering
@app.get("/todos", response_model=List[TodoOut])
def list_todos(is_done: Optional[bool] = None):
    """
    Fetch all todos.
    Optionally filter: /todos?is_done=true or /todos?is_done=false
    """
    conn = get_conn()
    try:
        if is_done is None:
            rows = conn.execute(
                "SELECT id, title, is_done, created_at, updated_at FROM todos ORDER BY id DESC"
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, title, is_done, created_at, updated_at FROM todos WHERE is_done = ? ORDER BY id DESC",
                (1 if is_done else 0,),
            ).fetchall()

        return [row_to_todo(r) for r in rows]
    finally:
        conn.close()

#get single todo by id

@app.get("/todos/{todo_id}", response_model=TodoOut)
def get_todo(todo_id: int):
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT id, title, is_done, created_at, updated_at FROM todos WHERE id = ?",
            (todo_id,),
        ).fetchone()

        if row is None:
            # FastAPI will return 404 if we raise HTTPException
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Todo not found")

        return row_to_todo(row)
    finally:
        conn.close()

#create new todo
@app.post("/todos", response_model=TodoOut, status_code=201)
def create_todo(payload: TodoCreate):
    conn = get_conn()
    try:
        cur = conn.execute(
            "INSERT INTO todos (title, is_done) VALUES (?, ?)",
            (payload.title, 1 if payload.is_done else 0),
        )
        conn.commit()

        todo_id = cur.lastrowid
        row = conn.execute(
            "SELECT id, title, is_done, created_at, updated_at FROM todos WHERE id = ?",
            (todo_id,),
        ).fetchone()

        return row_to_todo(row)
    finally:
        conn.close()
#update existing todo
@app.put("/todos/{todo_id}", response_model=TodoOut)
def update_todo( payload: TodoUpdate):
    conn = get_conn()
    todo_id = payload.id
    print("payload id:", todo_id )
    try:
        conn.execute(
            "UPDATE todos SET title = ?, is_done = ?, updated_at = datetime('now') WHERE id = ?",
            (payload.title, 1 if payload.is_done else 0, todo_id),
        )
        conn.commit()

        row = conn.execute(
            "SELECT id, title, is_done, created_at, updated_at FROM todos WHERE id = ?",
            (todo_id,),
        ).fetchone()

        if row is None:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Todo not found")

        return row_to_todo(row)
    finally:
        conn.close()
#delete todo by id
@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int):
    conn = get_conn()
    try:
        conn.execute(
            "DELETE FROM todos WHERE id = ?",
            (todo_id,),
        )
        conn.commit()
    finally:
        conn.close()
