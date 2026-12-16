import { useEffect, useState } from "react";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/tasks";
import type { Task, TaskInput } from "@/types/task";

// タスク一覧の取得と更新。APIが成功した後に一覧へ反映する
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    fetchTasks()
      .then((fetched) => {
        if (isActive) setTasks(fetched);
      })
      .catch(() => {
        if (isActive) setError("タスクの取得に失敗しました");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const addTask = async (input: TaskInput) => {
    setError(null);
    try {
      const created = await createTask(input);
      setTasks((current) => [...current, created]);
      return true;
    } catch {
      setError("タスクの追加に失敗しました");
      return false;
    }
  };

  const editTask = async (id: string, input: TaskInput) => {
    setError(null);
    try {
      const updated = await updateTask(id, input);
      setTasks((current) =>
        current.map((task) => (task.id === id ? updated : task)),
      );
      return true;
    } catch {
      setError("タスクの更新に失敗しました");
      return false;
    }
  };

  const removeTask = async (id: string) => {
    setError(null);
    try {
      await deleteTask(id);
      setTasks((current) => current.filter((task) => task.id !== id));
      return true;
    } catch {
      setError("タスクの削除に失敗しました");
      return false;
    }
  };

  return { tasks, isLoading, error, addTask, editTask, removeTask };
}
