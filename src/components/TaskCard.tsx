"use client";

import { useState } from "react";
import TaskForm from "@/components/TaskForm";
import TaskView from "@/components/TaskView";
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
            <TaskView
              task={task}
              onEdit={() => setIsEditing(true)}
              onDelete={() => onDelete(task)}
            />
          )}
        </CardContent>
      </Card>
    </article>
  );
}
