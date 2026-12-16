"use client";

import TaskCard from "@/components/TaskCard";
import { Badge } from "@/components/ui/badge";
import { statusDotClass } from "@/lib/taskStatus";
import type { Task, TaskInput, TaskStatus } from "@/types/task";

type KanbanColumnProps = {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onUpdate: (id: string, input: TaskInput) => Promise<boolean>;
  onDelete: (task: Task) => void;
};

export default function KanbanColumn({
  status,
  label,
  tasks,
  onUpdate,
  onDelete,
}: KanbanColumnProps) {
  return (
    <section
      aria-label={label}
      className="flex flex-col gap-3 rounded-2xl bg-muted/60 p-3 ring-1 ring-foreground/5"
    >
      <div className="flex items-center gap-2 px-1">
        <span
          aria-hidden="true"
          className={`size-2.5 rounded-full ${statusDotClass[status]}`}
        />
        <h2 className="font-semibold">{label}</h2>
        <Badge variant="secondary" className="ml-auto">
          {tasks.length}
        </Badge>
      </div>
      {tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed py-6 text-center text-sm text-muted-foreground">
          タスクはありません
        </p>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))
      )}
    </section>
  );
}
