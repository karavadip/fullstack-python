export interface TodoResponse {
  id: number;
  title: string;
  is_done: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTodoPayload {
  title: string;
  is_done?: boolean;
}

export interface UpdateTodoPayload {
  title?: string;
  is_done?: boolean;
  id: number;
}
const API_BASE_URL = "http://127.0.0.1:8000";

export const todosService = {
  /**
   * Fetch all todos, optionally filtered by completion status
   */
  async getAllTodos(isDone?: boolean): Promise<TodoResponse[]> {
    const url = isDone !== undefined 
      ? `${API_BASE_URL}/todos?is_done=${isDone}` 
      : `${API_BASE_URL}/todos`;
    
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch todos: ${res.statusText}`);
    }
    return res.json();
  },

  /**
   * Fetch a single todo by ID
   */
  async getTodoById(todoId: number): Promise<TodoResponse> {
    const res = await fetch(`${API_BASE_URL}/todos/${todoId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch todo ${todoId}: ${res.statusText}`);
    }
    return res.json();
  },

  /**
   * Create a new todo
   */
  async createTodo(payload: CreateTodoPayload): Promise<TodoResponse> {
    const res = await fetch(`${API_BASE_URL}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Failed to create todo: ${res.statusText}`);
    }
    return res.json();
  },
    /** Update an existing todo */
  async updateTodo(payload: UpdateTodoPayload): Promise<TodoResponse> {
    const todoId = payload.id;
    const res = await fetch(`${API_BASE_URL}/todos/${todoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Failed to update todo ${todoId}: ${res.statusText}`);
    }
    return res.json();
  },
    /** Delete an existing todo */
    async deleteTodo(todoId: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/todos/${todoId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(`Failed to delete todo ${todoId}: ${res.statusText}`);
    }
  }
};
