"use client";

import { useEffect, useState } from "react";
import TaskCard from "@/components/TaskCard";
import TaskForm, { statusOptions } from "@/components/TaskForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/tasks";
import type { Task, TaskInput, TaskStatus } from "@/types/task";

const statusDotClass: Record<TaskStatus, string> = {
  todo: "bg-slate-400",
  in_progress: "bg-amber-500",
  done: "bg-emerald-500",
};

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
    <div className="flex w-full max-w-6xl flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">タスクカンバン</h1>
        <p className="text-sm text-muted-foreground">
          タスクを Todo / In Progress / Done で管理します
        </p>
      </header>

      <Card className="max-w-md shadow-sm">
        <CardHeader>
          <CardTitle>新しいタスク</CardTitle>
        </CardHeader>
        <CardContent>
          <TaskForm
            label="タスクを追加"
            submitLabel="追加"
            onSubmit={handleCreate}
          />
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/10">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">読み込み中…</p>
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
                className="flex flex-col gap-3 rounded-2xl bg-muted/60 p-3 ring-1 ring-foreground/5"
              >
                <div className="flex items-center gap-2 px-1">
                  <span
                    aria-hidden="true"
                    className={`size-2.5 rounded-full ${statusDotClass[option.value]}`}
                  />
                  <h2 className="font-semibold">{option.label}</h2>
                  <Badge variant="secondary" className="ml-auto">
                    {columnTasks.length}
                  </Badge>
                </div>
                {columnTasks.length === 0 ? (
                  <p className="rounded-xl border border-dashed py-6 text-center text-sm text-muted-foreground">
                    タスクはありません
                  </p>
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
