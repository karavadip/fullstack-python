import { createAsyncThunk, createSlice, nanoid } from "@reduxjs/toolkit";
import type { PayloadAction, Update } from "@reduxjs/toolkit";
import { todosService, type TodoResponse, type CreateTodoPayload, type UpdateTodoPayload } from "../../services/todos-service";

export type Todo = { id: number; title: string; done: boolean };

type TodosState = {
  items: Todo[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: TodosState = {
  items: [],
  status: "idle",
  error: null,
};

/**
 * Fetch all todos from the backend
 */
export const fetchTodos = createAsyncThunk<Todo[]>(
  "todos/fetchTodos",
  async () => {
    const data = await todosService.getAllTodos();
    return data.map((t: TodoResponse) => ({
      id: t.id,
      title: t.title,
      done: t.is_done,
    }));
  }
);

/**
 * Create a new todo on the backend
 */
export const createTodoAsync = createAsyncThunk<Todo, string>(
  "todos/createTodo",
  async (title: string) => {
    const data = await todosService.createTodo({ title, is_done: false });
    return {
      id: data.id,
      title: data.title,
      done: data.is_done,
    };
  }
);

export const updateTodoAsync = createAsyncThunk<Todo, UpdateTodoPayload>(
  "todos/updateTodo",
  async (todo: UpdateTodoPayload) => {
    const data = await todosService.updateTodo(todo);
    return {
      id: data.id,
      title: data.title,
      done: data.is_done,
    };
  }
);

const todosSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTodo: {
      reducer: (state, action: PayloadAction<Todo>) => {
        state.items.unshift(action.payload);
      },
      prepare: (title: string) => ({
        payload: { id: Date.now(), title, done: false } as Todo,
      }),
    },
    toggleTodo: (state, action: PayloadAction<number>) => {
      const todo = state.items.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;
    },
    removeTodo: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
    clearTodos: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
      .addCase(createTodoAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createTodoAsync.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items.unshift(action.payload);
      })
      .addCase(createTodoAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to create todo";
      });
  },
});

export const { addTodo, toggleTodo, removeTodo, clearTodos } = todosSlice.actions;
export default todosSlice.reducer;
