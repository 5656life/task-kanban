import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import TaskStatusSelect from "@/components/TaskStatusSelect";

beforeEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("TaskStatusSelect", () => {
  it("3つのステータスを選択肢として表示し、現在値を選択する", () => {
    render(<TaskStatusSelect value="done" onChange={vi.fn()} />);

    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["Todo", "In Progress", "Done"]);
    expect(
      (screen.getByLabelText("ステータス") as HTMLSelectElement).value,
    ).toBe("done");
  });

  it("選択を変えると、選んだステータスを通知する", () => {
    const onChange = vi.fn();
    render(<TaskStatusSelect value="todo" onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("ステータス"), {
      target: { value: "in_progress" },
    });

    expect(onChange).toHaveBeenCalledWith("in_progress");
  });
});
