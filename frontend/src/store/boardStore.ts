import { create } from "zustand";
import { apiFetch } from "@/lib/api";
import { applyTaskMove } from "@/lib/taskOrder";
import type { BoardDetails, BoardSummary, Task } from "@/types/board";

type TaskFilter = {
  assigneeId?: string;
};

type BoardState = {
  boards: BoardSummary[];
  activeBoard: BoardDetails | null;
  loadingBoard: boolean;
  error: string | null;
  lastBoardFilter: TaskFilter | undefined;
  fetchBoards: () => Promise<void>;
  createBoard: (title: string) => Promise<BoardSummary>;
  updateBoard: (boardId: string, title: string) => Promise<BoardDetails>;
  deleteBoard: (boardId: string) => Promise<void>;
  fetchBoard: (boardId: string, filter?: TaskFilter) => Promise<void>;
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
  inviteMember: (boardId: string, email: string) => Promise<void>;
  removeMember: (boardId: string, userId: string) => Promise<void>;
  createColumn: (boardId: string, title: string) => Promise<void>;
  updateColumn: (columnId: string, title: string) => Promise<void>;
  deleteColumn: (columnId: string) => Promise<void>;
  clearActiveBoard: () => void;
};

export const useBoardStore = create<BoardState>((set, get) => ({
  boards: [],
  activeBoard: null,
  loadingBoard: false,
  error: null,
  lastBoardFilter: undefined,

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
      slug: data.board.slug,
      role: data.board.role,
      createdAt: data.board.createdAt,
    };

    set((state) => ({
      boards: [summary, ...state.boards],
      error: null,
    }));

    return summary;
  },

  updateBoard: async (boardId, title) => {
    const data = await apiFetch<BoardDetails>(`/api/boards/${boardId}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    });

    set((state) => ({
      boards: state.boards.map((board) =>
        board.id === data.board.id
          ? {
              ...board,
              title: data.board.title,
              slug: data.board.slug,
            }
          : board
      ),
      activeBoard:
        state.activeBoard?.board.id === data.board.id ? data : state.activeBoard,
      error: null,
    }));

    return data;
  },

  deleteBoard: async (boardId) => {
    await apiFetch<void>(`/api/boards/${boardId}`, {
      method: "DELETE",
    });

    set((state) => ({
      boards: state.boards.filter((board) => board.id !== boardId),
      activeBoard:
        state.activeBoard?.board.id === boardId ? null : state.activeBoard,
      error: null,
    }));
  },

  fetchBoard: async (boardId, filter) => {
    set({ loadingBoard: true, error: null, lastBoardFilter: filter });

    try {
      const query = filter?.assigneeId
        ? `?assigneeId=${encodeURIComponent(filter.assigneeId)}`
        : "";
      const data = await apiFetch<BoardDetails>(`/api/boards/${boardId}${query}`);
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

    await get().fetchBoard(board.board.id, get().lastBoardFilter);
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

  inviteMember: async (boardId, email) => {
    const data = await apiFetch<{ member: BoardDetails["members"][number] }>(
      `/api/boards/${boardId}/members`,
      {
        method: "POST",
        body: JSON.stringify({ email }),
      }
    );

    set((state) => {
      if (!state.activeBoard || state.activeBoard.board.id !== boardId) {
        return state;
      }

      return {
        activeBoard: {
          ...state.activeBoard,
          members: [...state.activeBoard.members, data.member],
        },
      };
    });
  },

  removeMember: async (boardId, userId) => {
    await apiFetch<void>(`/api/boards/${boardId}/members/${userId}`, {
      method: "DELETE",
    });

    set((state) => {
      if (!state.activeBoard || state.activeBoard.board.id !== boardId) {
        return state;
      }

      return {
        activeBoard: {
          ...state.activeBoard,
          members: state.activeBoard.members.filter(
            (member) => member.userId !== userId
          ),
        },
      };
    });
  },

  createColumn: async (boardId, title) => {
    const data = await apiFetch<{ column: BoardDetails["columns"][number] }>(
      `/api/boards/${boardId}/columns`,
      {
        method: "POST",
        body: JSON.stringify({ title }),
      }
    );

    set((state) => {
      if (!state.activeBoard || state.activeBoard.board.id !== boardId) {
        return state;
      }

      return {
        activeBoard: {
          ...state.activeBoard,
          columns: [...state.activeBoard.columns, data.column],
        },
      };
    });
  },

  updateColumn: async (columnId, title) => {
    const data = await apiFetch<{ column: BoardDetails["columns"][number] }>(
      `/api/columns/${columnId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ title }),
      }
    );

    set((state) => {
      if (!state.activeBoard) {
        return state;
      }

      return {
        activeBoard: {
          ...state.activeBoard,
          columns: state.activeBoard.columns.map((column) =>
            column.id === columnId ? data.column : column
          ),
        },
      };
    });
  },

  deleteColumn: async (columnId) => {
    const board = get().activeBoard;

    if (!board) {
      return;
    }

    await apiFetch<void>(`/api/columns/${columnId}`, {
      method: "DELETE",
    });

    await get().fetchBoard(board.board.id, get().lastBoardFilter);
  },

  clearActiveBoard: () => {
    set({ activeBoard: null, loadingBoard: false, error: null });
  },
}));
