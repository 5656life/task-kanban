"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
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
  const idPrefix = useId();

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
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-title`}>タイトル</Label>
        <Input
          id={`${idPrefix}-title`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={error ? true : undefined}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-description`}>説明</Label>
        <Textarea
          id={`${idPrefix}-description`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-status`}>ステータス</Label>
        <NativeSelect
          id={`${idPrefix}-status`}
          value={status}
          onChange={(event) => setStatus(event.target.value as TaskStatus)}
        >
          {statusOptions.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            キャンセル
          </Button>
        )}
      </div>
    </form>
  );
}
