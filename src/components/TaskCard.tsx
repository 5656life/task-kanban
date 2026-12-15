"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import TaskForm from "@/components/TaskForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Task, TaskInput } from "@/types/task";

type TaskCardProps = {
  task: Task;
  onUpdate: (id: string, input: TaskInput) => Promise<boolean>;
  onDelete: (task: Task) => void;
};

export default function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article aria-label={task.title}>
      <Card size="sm" className="shadow-sm transition-shadow hover:shadow-md">
        <CardContent>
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
            <div className="flex flex-col gap-2">
              <h3 className="font-medium leading-snug">{task.title}</h3>
              {task.description && (
                <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                  {task.description}
                </p>
              )}
              <div className="flex gap-1.5 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Pencil data-icon="inline-start" aria-hidden="true" />
                  編集
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => onDelete(task)}
                >
                  <Trash2 data-icon="inline-start" aria-hidden="true" />
                  削除
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </article>
  );
}
