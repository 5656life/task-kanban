"use client";

import KanbanColumn from "@/components/KanbanColumn";
import TaskForm from "@/components/TaskForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTasks } from "@/hooks/useTasks";
import { statusOptions } from "@/lib/taskStatus";
import type { Task } from "@/types/task";

export default function KanbanBoard() {
  const { tasks, isLoading, error, addTask, editTask, removeTask } = useTasks();

  const handleDelete = (task: Task) => {
    if (!window.confirm(`「${task.title}」を削除しますか？`)) return;
    void removeTask(task.id);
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
            onSubmit={addTask}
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
          {statusOptions.map((option) => (
            <KanbanColumn
              key={option.value}
              status={option.value}
              label={option.label}
              tasks={tasks.filter((task) => task.status === option.value)}
              onUpdate={editTask}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
