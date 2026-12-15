import { expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Page from "@/app/page";

vi.mock("@/lib/tasks", () => ({
  fetchTasks: vi.fn().mockResolvedValue([]),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

test("Page renders the kanban heading and the three status columns", async () => {
  render(<Page />);

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "タスクカンバン",
  );
  for (const name of ["Todo", "In Progress", "Done"]) {
    expect(await screen.findByRole("region", { name })).toBeTruthy();
  }
});
