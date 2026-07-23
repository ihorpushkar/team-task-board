import { create } from "zustand";
import { apiFetch } from "@/lib/api";
import { applyTaskMove } from "@/lib/taskOrder";
import type { BoardDetails, BoardSummary, Task } from "@/types/board";

type BoardState = {
  boards: BoardSummary[];
  activeBoard: BoardDetails | null;
  loadingBoard: boolean;
  error: string | null;
  fetchBoards: () => Promise<void>;
  createBoard: (title: string) => Promise<BoardSummary>;
  fetchBoard: (boardId: string) => Promise<void>;
  createTask: (
    columnId: string,
    input: {
      title: string;
      description?: string | null;
      assigneeId?: string | null;
      dueDate?: string | null;
    }
  ) => Promise<void>;
  updateTask: (
    taskId: string,
    input: {
      title?: string;
      description?: string | null;
      assigneeId?: string | null;
      dueDate?: string | null;
      columnId?: string;
    }
  ) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  moveTask: (taskId: string, columnId: string, order: number) => Promise<void>;
  clearActiveBoard: () => void;
};

export const useBoardStore = create<BoardState>((set, get) => ({
  boards: [],
  activeBoard: null,
  loadingBoard: false,
  error: null,

  fetchBoards: async () => {
    const data = await apiFetch<{ boards: BoardSummary[] }>("/api/boards");
    set({ boards: data.boards, error: null });
  },

  createBoard: async (title) => {
    const data = await apiFetch<BoardDetails>("/api/boards", {
      method: "POST",
      body: JSON.stringify({ title }),
    });

    const summary: BoardSummary = {
      id: data.board.id,
      title: data.board.title,
      role: data.board.role,
      createdAt: data.board.createdAt,
    };

    set((state) => ({
      boards: [summary, ...state.boards],
      error: null,
    }));

    return summary;
  },

  fetchBoard: async (boardId) => {
    set({ loadingBoard: true, error: null });

    try {
      const data = await apiFetch<BoardDetails>(`/api/boards/${boardId}`);
      set({ activeBoard: data, loadingBoard: false });
    } catch (error) {
      set({
        loadingBoard: false,
        error: error instanceof Error ? error.message : "Failed to load board",
      });
      throw error;
    }
  },

  createTask: async (columnId, input) => {
    const data = await apiFetch<{ task: Task }>(`/api/columns/${columnId}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        title: input.title,
        description: input.description ?? null,
        assigneeId: input.assigneeId ?? null,
        dueDate: input.dueDate ?? null,
      }),
    });

    set((state) => {
      if (!state.activeBoard) {
        return state;
      }

      return {
        activeBoard: {
          ...state.activeBoard,
          tasks: [...state.activeBoard.tasks, data.task],
        },
      };
    });
  },

  updateTask: async (taskId, input) => {
    const board = get().activeBoard;

    if (!board) {
      return;
    }

    const existing = board.tasks.find((task) => task.id === taskId);

    if (!existing) {
      return;
    }

    await apiFetch<{ task: Task }>(`/api/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: input.title,
        description: input.description,
        assigneeId: input.assigneeId,
        dueDate: input.dueDate,
      }),
    });

    if (input.columnId && input.columnId !== existing.columnId) {
      const order = board.tasks.filter(
        (task) => task.columnId === input.columnId
      ).length;

      await apiFetch<{ task: Task }>(`/api/tasks/${taskId}/move`, {
        method: "PATCH",
        body: JSON.stringify({
          columnId: input.columnId,
          order,
        }),
      });
    }

    await get().fetchBoard(board.board.id);
  },

  deleteTask: async (taskId) => {
    await apiFetch<void>(`/api/tasks/${taskId}`, {
      method: "DELETE",
    });

    set((state) => {
      if (!state.activeBoard) {
        return state;
      }

      return {
        activeBoard: {
          ...state.activeBoard,
          tasks: state.activeBoard.tasks.filter((task) => task.id !== taskId),
        },
      };
    });
  },

  moveTask: async (taskId, columnId, order) => {
    const board = get().activeBoard;

    if (!board) {
      return;
    }

    const previousTasks = board.tasks;
    const optimisticTasks = applyTaskMove(previousTasks, taskId, columnId, order);

    set({
      activeBoard: {
        ...board,
        tasks: optimisticTasks,
      },
    });

    try {
      const data = await apiFetch<{ task: Task }>(`/api/tasks/${taskId}/move`, {
        method: "PATCH",
        body: JSON.stringify({ columnId, order }),
      });

      set((state) => {
        if (!state.activeBoard) {
          return state;
        }

        return {
          activeBoard: {
            ...state.activeBoard,
            tasks: state.activeBoard.tasks.map((task) =>
              task.id === taskId ? data.task : task
            ),
          },
        };
      });
    } catch (error) {
      set({
        activeBoard: {
          ...board,
          tasks: previousTasks,
        },
        error: error instanceof Error ? error.message : "Failed to move task",
      });
      throw error;
    }
  },

  clearActiveBoard: () => {
    set({ activeBoard: null, loadingBoard: false, error: null });
  },
}));
