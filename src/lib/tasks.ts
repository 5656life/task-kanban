import { createSupabaseClient } from "@/lib/supabase";
import type { Task, TaskInput } from "@/types/task";

const TABLE = "tasks";

function normalizeInput(input: TaskInput): TaskInput {
  const title = input.title.trim();
  if (title === "") {
    throw new Error("タイトルを入力してください");
  }
  return { ...input, title };
}

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await createSupabaseClient()
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Task[];
}

export async function createTask(input: TaskInput): Promise<Task> {
  const values = normalizeInput(input);
  const { data, error } = await createSupabaseClient()
    .from(TABLE)
    .insert(values)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Task;
}

export async function updateTask(id: string, input: TaskInput): Promise<Task> {
  const values = normalizeInput(input);
  const { data, error } = await createSupabaseClient()
    .from(TABLE)
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await createSupabaseClient()
    .from(TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}
