export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  created_at: string;
};

export type TaskInput = {
  title: string;
  description: string | null;
  status: TaskStatus;
};
