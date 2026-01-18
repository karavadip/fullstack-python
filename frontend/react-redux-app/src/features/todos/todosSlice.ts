import { createAsyncThunk, createEntityAdapter, createSlice, nanoid } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { todosService, type TodoResponse,           type UpdateTodoPayload } from "../../services/todos-service";

export type Todo = { id: number; title: string; done: boolean; created_at: string; updated_at: string };

// Edit State for UI interactions
export interface EditState {
  editId: number | null;
  editText: string;
  pendingDone: Record<number, boolean>;
}

export type EditAction = 
  | { type: "START_EDIT"; id: number; text: string }
  | { type: "UPDATE_TEXT"; text: string }
  | { type: "TOGGLE_DONE"; id: number; currentDone: boolean }
  | { type: "RESET" };

export const editReducer = (state: EditState, action: EditAction): EditState => {
  switch (action.type) {
    case "START_EDIT":
      return { ...state, editId: action.id, editText: action.text };
    case "UPDATE_TEXT":
      return { ...state, editText: action.text };
    case "TOGGLE_DONE":
      return {
        ...state,
        pendingDone: {
          ...state.pendingDone,
          [action.id]: !action.currentDone,
        },
      };
    case "RESET":
      return { editId: null, editText: "", pendingDone: {} };
    default:
      return state;
  }
};

const todosAdapter = createEntityAdapter<Todo>({
  sortComparer: (a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? ""),
});

type TodosState = {
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
} & ReturnType<typeof todosAdapter.getInitialState>;

const initialState: TodosState = todosAdapter.getInitialState({
  status: "idle",
  error: null,
});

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
      created_at: t.created_at,
      updated_at: t.updated_at,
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
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  }
);

/** Update an existing todo on the backend
 */

export const updateTodoAsync = createAsyncThunk<Todo, UpdateTodoPayload>(
  "todos/updateTodo",
  async (todo: UpdateTodoPayload) => {
    const data = await todosService.updateTodo(todo);
    return {
      id: data.id,
      title: data.title,
      done: data.is_done,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  }
);

/** Delete an existing todo on the backend */
export const deleteTodoAsync = createAsyncThunk<number, number>(
  "todos/deleteTodo",
  async (todoId: number) => {
    await todosService.deleteTodo(todoId);
    return todoId;
  }
);

const todosSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    addTodo: {
      reducer: (state, action: PayloadAction<Todo>) => {
        todosAdapter.addOne(state, action.payload);
      },
      prepare: (title: string) => {
        const now = new Date().toISOString();
        return {
          payload: { id: Date.now(), title, done: false, created_at: now, updated_at: now } as Todo,
        };
      },
    },
    toggleTodo: (state, action: PayloadAction<number>) => {
      const todo = state.entities[action.payload];
      if (todo) {
        todosAdapter.updateOne(state, { id: action.payload, changes: { done: !todo.done } });
      }
    },
    removeTodo: (state, action: PayloadAction<number>) => {
      todosAdapter.removeOne(state, action.payload);
    },
    clearTodos: (state) => {
      todosAdapter.removeAll(state);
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
        todosAdapter.setAll(state, action.payload);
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
        todosAdapter.addOne(state, action.payload);
      })
      .addCase(createTodoAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to create todo";
      })
      .addCase(updateTodoAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateTodoAsync.fulfilled, (state, action) => {
        todosAdapter.upsertOne(state, action.payload);
        state.status = "idle";
      })
      .addCase(updateTodoAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
    .addCase(deleteTodoAsync.pending, (state) => {
        state.status = "loading";
        state.error = null;
    })
    .addCase(deleteTodoAsync.fulfilled, (state, action) => {
        todosAdapter.removeOne(state, action.payload);
        state.status = "idle";
    })
    .addCase(deleteTodoAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to delete todo";
    });
  },
});

export const { addTodo, toggleTodo, removeTodo, clearTodos } = todosSlice.actions;
export default todosSlice.reducer;

// Entity adapter selectors
export const todosSelectors = todosAdapter.getSelectors((state: any) => state.todos);
