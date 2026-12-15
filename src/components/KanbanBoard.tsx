"use client";

import { useEffect, useState } from "react";
import TaskCard from "@/components/TaskCard";
import TaskForm, { statusOptions } from "@/components/TaskForm";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/tasks";
import type { Task, TaskInput } from "@/types/task";

export default function KanbanBoard() {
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

  const handleCreate = async (input: TaskInput) => {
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

  const handleUpdate = async (id: string, input: TaskInput) => {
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

  const handleDelete = async (task: Task) => {
    if (!window.confirm(`「${task.title}」を削除しますか？`)) return;
    setError(null);
    try {
      await deleteTask(task.id);
      setTasks((current) => current.filter((item) => item.id !== task.id));
    } catch {
      setError("タスクの削除に失敗しました");
    }
  };

  return (
    <div className="flex w-full max-w-5xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">タスクカンバン</h1>

      <section className="max-w-md rounded border border-zinc-200 p-4 dark:border-zinc-800">
        <TaskForm
          label="タスクを追加"
          submitLabel="追加"
          onSubmit={handleCreate}
        />
      </section>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {isLoading ? (
        <p>読み込み中…</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {statusOptions.map((option) => {
            const columnTasks = tasks.filter(
              (task) => task.status === option.value,
            );
            return (
              <section
                key={option.value}
                aria-label={option.label}
                className="flex flex-col gap-2 rounded bg-zinc-100 p-3 dark:bg-zinc-950"
              >
                <h2 className="font-semibold">{option.label}</h2>
                {columnTasks.length === 0 ? (
                  <p className="text-sm text-zinc-500">タスクはありません</p>
                ) : (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
