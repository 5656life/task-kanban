import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import KanbanColumn from "@/components/KanbanColumn";
import type { Task } from "@/types/task";

const makeTask = (id: string, title: string): Task => ({
  id,
  title,
  description: null,
  status: "todo",
  created_at: "2026-11-20T00:00:00Z",
});

beforeEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const renderColumn = (tasks: Task[]) =>
  render(
    <KanbanColumn
      status="todo"
      label="Todo"
      tasks={tasks}
      onUpdate={vi.fn()}
      onDelete={vi.fn()}
    />,
  );

describe("KanbanColumn", () => {
  it("タスクがあるとき、見出し・件数・カードを表示する", () => {
    renderColumn([makeTask("1", "A"), makeTask("2", "B")]);
    const region = screen.getByRole("region", { name: "Todo" });

    expect(within(region).getByRole("heading", { name: "Todo" })).toBeTruthy();
    expect(within(region).getByText("2")).toBeTruthy();
    expect(within(region).getAllByRole("article")).toHaveLength(2);
    expect(within(region).queryByText("タスクはありません")).toBeNull();
  });

  it("タスクが0件のとき、件数0と空状態を表示する", () => {
    renderColumn([]);

    expect(screen.getByText("0")).toBeTruthy();
    expect(screen.getByText("タスクはありません")).toBeTruthy();
  });
});
