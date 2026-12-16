"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Task } from "@/types/task";

type TaskViewProps = {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
};

export default function TaskView({ task, onEdit, onDelete }: TaskViewProps) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-medium leading-snug">{task.title}</h3>
      {task.description && (
        <p className="text-sm whitespace-pre-wrap text-muted-foreground">
          {task.description}
        </p>
      )}
      <div className="flex gap-1.5 pt-1">
        <Button type="button" variant="outline" size="sm" onClick={onEdit}>
          <Pencil data-icon="inline-start" aria-hidden="true" />
          編集
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={onDelete}
        >
          <Trash2 data-icon="inline-start" aria-hidden="true" />
          削除
        </Button>
      </div>
    </div>
  );
}
