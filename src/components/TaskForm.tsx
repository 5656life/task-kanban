"use client";

import { useState, type FormEvent } from "react";
import type { TaskInput, TaskStatus } from "@/types/task";

export const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

type TaskFormProps = {
  label: string;
  submitLabel: string;
  initialValue?: TaskInput;
  // 成功したら true を返す（true のときだけ追加フォームは入力を初期化する）
  onSubmit: (input: TaskInput) => Promise<boolean>;
  onCancel?: () => void;
};

const emptyInput: TaskInput = { title: "", description: null, status: "todo" };

export default function TaskForm({
  label,
  submitLabel,
  initialValue = emptyInput,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialValue.title);
  const [description, setDescription] = useState(initialValue.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(initialValue.status);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (title.trim() === "") {
      setError("タイトルを入力してください");
      return;
    }
    setError(null);

    const succeeded = await onSubmit({
      title,
      description: description.trim() === "" ? null : description,
      status,
    });

    if (succeeded && !onCancel) {
      setTitle(emptyInput.title);
      setDescription("");
      setStatus(emptyInput.status);
    }
  };

  return (
    <form
      aria-label={label}
      onSubmit={handleSubmit}
      className="flex flex-col gap-2"
    >
      <label className="flex flex-col gap-1 text-sm">
        タイトル
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        説明
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        ステータス
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as TaskStatus)}
          className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded bg-foreground px-3 py-1 text-sm text-background"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
