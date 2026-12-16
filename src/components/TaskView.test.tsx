import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import TaskView from "@/components/TaskView";
import type { Task } from "@/types/task";

const task: Task = {
  id: "1",
  title: "A",
  description: "詳細メモ",
  status: "todo",
  created_at: "2026-11-20T00:00:00Z",
};

beforeEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("TaskView", () => {
  it("タイトルと説明を表示する", () => {
    render(<TaskView task={task} onEdit={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "A" })).toBeTruthy();
    expect(screen.getByText("詳細メモ")).toBeTruthy();
  });

  it("説明がないとき、説明は表示しない", () => {
    const { container } = render(
      <TaskView
        task={{ ...task, description: null }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(container.querySelector("p")).toBeNull();
  });

  it("編集・削除ボタンを押すと、それぞれの操作を通知する", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<TaskView task={task} onEdit={onEdit} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole("button", { name: "編集" }));
    fireEvent.click(screen.getByRole("button", { name: "削除" }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
