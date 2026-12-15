"use client";

import { useState } from "react";
import TaskForm from "@/components/TaskForm";
import type { Task, TaskInput } from "@/types/task";

type TaskCardProps = {
  task: Task;
  onUpdate: (id: string, input: TaskInput) => Promise<boolean>;
  onDelete: (task: Task) => void;
};

export default function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article
      aria-label={task.title}
      className="rounded border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
    >
      {isEditing ? (
        <TaskForm
          label={`${task.title}を編集`}
          submitLabel="保存"
          initialValue={{
            title: task.title,
            description: task.description,
            status: task.status,
          }}
          onSubmit={async (input) => {
            const succeeded = await onUpdate(task.id, input);
            if (succeeded) setIsEditing(false);
            return succeeded;
          }}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <>
          <h3 className="font-medium">{task.title}</h3>
          {task.description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {task.description}
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-sm underline"
            >
              編集
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="text-sm text-red-600 underline"
            >
              削除
            </button>
          </div>
        </>
      )}
    </article>
  );
}
