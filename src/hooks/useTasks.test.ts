import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { useTasks } from "@/hooks/useTasks";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/tasks";
import type { Task, TaskInput } from "@/types/task";

vi.mock("@/lib/tasks", () => ({
  fetchTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

const task: Task = {
  id: "1",
  title: "A",
  description: null,
  status: "todo",
  created_at: "2026-11-20T00:00:00Z",
};
const input: TaskInput = { title: "B", description: null, status: "done" };

beforeEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.mocked(fetchTasks).mockResolvedValue([task]);
  vi.mocked(createTask).mockResolvedValue({ ...task, ...input, id: "2" });
  vi.mocked(updateTask).mockResolvedValue({ ...task, ...input });
  vi.mocked(deleteTask).mockResolvedValue(undefined);
});

const renderTasks = async () => {
  const hook = renderHook(() => useTasks());
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
};

describe("useTasks", () => {
  it("取得に成功すると、タスク一覧を返す", async () => {
    const { result } = await renderTasks();

    expect(result.current.tasks).toEqual([task]);
    expect(result.current.error).toBeNull();
  });

  it("取得に失敗すると、エラー文言を返し一覧は空になる", async () => {
    vi.mocked(fetchTasks).mockRejectedValue(new Error("x"));
    const { result } = await renderTasks();

    expect(result.current.tasks).toEqual([]);
    expect(result.current.error).toBe("タスクの取得に失敗しました");
  });

  it("追加に成功すると true を返し、末尾に追加する", async () => {
    const { result } = await renderTasks();

    let succeeded: boolean | undefined;
    await act(async () => {
      succeeded = await result.current.addTask(input);
    });

    expect(succeeded).toBe(true);
    expect(result.current.tasks.map((item) => item.id)).toEqual(["1", "2"]);
  });

  it("更新に成功すると true を返し、対象を置き換える", async () => {
    const { result } = await renderTasks();

    await act(async () => {
      expect(await result.current.editTask("1", input)).toBe(true);
    });

    expect(result.current.tasks).toEqual([{ ...task, ...input }]);
  });

  it("削除に成功すると、対象を一覧から除く", async () => {
    const { result } = await renderTasks();

    await act(() => result.current.removeTask("1"));

    expect(result.current.tasks).toEqual([]);
  });

  it("追加・更新・削除に失敗すると、エラー文言を返し一覧は変わらない", async () => {
    vi.mocked(createTask).mockRejectedValue(new Error("x"));
    vi.mocked(updateTask).mockRejectedValue(new Error("x"));
    vi.mocked(deleteTask).mockRejectedValue(new Error("x"));
    const { result } = await renderTasks();

    await act(async () => {
      expect(await result.current.addTask(input)).toBe(false);
    });
    expect(result.current.error).toBe("タスクの追加に失敗しました");

    await act(async () => {
      expect(await result.current.editTask("1", input)).toBe(false);
    });
    expect(result.current.error).toBe("タスクの更新に失敗しました");

    await act(() => result.current.removeTask("1"));
    expect(result.current.error).toBe("タスクの削除に失敗しました");
    expect(result.current.tasks).toEqual([task]);
  });

  it("失敗後に次の操作が成功すると、エラーは消える", async () => {
    vi.mocked(createTask).mockRejectedValueOnce(new Error("x"));
    const { result } = await renderTasks();

    await act(async () => {
      await result.current.addTask(input);
    });
    await act(async () => {
      await result.current.addTask(input);
    });

    expect(result.current.error).toBeNull();
  });
});
