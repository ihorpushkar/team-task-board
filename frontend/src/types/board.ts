export type MemberUser = {
  id: string;
  email: string;
  name: string;
};

export type BoardSummary = {
  id: string;
  title: string;
  slug: string;
  role: string;
  createdAt: string;
};

export type BoardInfo = {
  id: string;
  title: string;
  slug: string;
  ownerId: string;
  createdAt: string;
  role: string;
};

export type Column = {
  id: string;
  boardId: string;
  title: string;
  order: number;
};

export type Task = {
  id: string;
  columnId: string;
  boardId: string;
  title: string;
  description: string | null;
  assigneeId: string | null;
  dueDate: string | null;
  order: number;
  assignee: MemberUser | null;
};

export type BoardMember = {
  id: string;
  boardId: string;
  userId: string;
  role: string;
  user: MemberUser;
};

export type BoardDetails = {
  board: BoardInfo;
  columns: Column[];
  tasks: Task[];
  members: BoardMember[];
};
