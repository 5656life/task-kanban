import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/tasks";
import type { Task } from "@/types/task";

type QueryResult = { data: unknown; error: { message: string } | null };

const queryResult: { current: QueryResult } = {
  current: { data: null, error: null },
};

const builder = {
  select: vi.fn(),
  order: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  single: vi.fn(),
  then: (resolve: (value: QueryResult) => unknown) =>
    Promise.resolve(queryResult.current).then(resolve),
};
const from = vi.fn();

vi.mock("@/lib/supabase", () => ({
  createSupabaseClient: () => ({ from }),
}));

const sampleTask: Task = {
  id: "1",
  title: "牛乳を買う",
  description: null,
  status: "todo",
  created_at: "2026-11-20T00:00:00Z",
};

beforeEach(() => {
  vi.resetAllMocks();
  queryResult.current = { data: null, error: null };
  from.mockReturnValue(builder);
  for (const name of [
    "select",
    "order",
    "insert",
    "update",
    "delete",
    "eq",
    "single",
  ] as const) {
    builder[name].mockReturnValue(builder);
  }
});

describe("fetchTasks", () => {
  it("タスクが存在するとき、作成日時の昇順で取得した一覧を返す", async () => {
    queryResult.current = { data: [sampleTask], error: null };

    const tasks = await fetchTasks();

    expect(from).toHaveBeenCalledWith("tasks");
    expect(builder.order).toHaveBeenCalledWith("created_at", {
      ascending: true,
    });
    expect(tasks).toEqual([sampleTask]);
  });

  it("タスクが0件のとき、空配列を返す", async () => {
    queryResult.current = { data: [], error: null };

    await expect(fetchTasks()).resolves.toEqual([]);
  });

  it("Supabaseがエラーを返したとき、例外を投げる", async () => {
    queryResult.current = { data: null, error: { message: "接続エラー" } };

    await expect(fetchTasks()).rejects.toThrow("接続エラー");
  });
});

describe("createTask", () => {
  it("正しい入力のとき、追加したタスクを返す", async () => {
    queryResult.current = { data: sampleTask, error: null };

    const task = await createTask({
      title: "牛乳を買う",
      description: null,
      status: "todo",
    });

    expect(builder.insert).toHaveBeenCalledWith({
      title: "牛乳を買う",
      description: null,
      status: "todo",
    });
    expect(task).toEqual(sampleTask);
  });

  it("タイトルの前後の空白は取り除いて保存する", async () => {
    queryResult.current = { data: sampleTask, error: null };

    await createTask({ title: "  牛乳を買う  ", description: null, status: "todo" });

    expect(builder.insert).toHaveBeenCalledWith(
      expect.objectContaining({ title: "牛乳を買う" }),
    );
  });

  it.each(["", "   "])(
    "タイトルが空または空白のみ(%j)のとき、Supabaseを呼ばずに例外を投げる",
    async (title) => {
      await expect(
        createTask({ title, description: null, status: "todo" }),
      ).rejects.toThrow("タイトルを入力してください");
      expect(from).not.toHaveBeenCalled();
    },
  );

  it("Supabaseがエラーを返したとき、例外を投げる", async () => {
    queryResult.current = { data: null, error: { message: "追加失敗" } };

    await expect(
      createTask({ title: "a", description: null, status: "todo" }),
    ).rejects.toThrow("追加失敗");
  });
});

describe("updateTask", () => {
  it("指定したIDのタスクを更新し、更新後のタスクを返す", async () => {
    const updated = { ...sampleTask, status: "done" as const };
    queryResult.current = { data: updated, error: null };

    const task = await updateTask("1", {
      title: "牛乳を買う",
      description: null,
      status: "done",
    });

    expect(builder.update).toHaveBeenCalledWith({
      title: "牛乳を買う",
      description: null,
      status: "done",
    });
    expect(builder.eq).toHaveBeenCalledWith("id", "1");
    expect(task).toEqual(updated);
  });

  it("タイトルが空白のみのとき、Supabaseを呼ばずに例外を投げる", async () => {
    await expect(
      updateTask("1", { title: " ", description: null, status: "todo" }),
    ).rejects.toThrow("タイトルを入力してください");
    expect(from).not.toHaveBeenCalled();
  });

  it("Supabaseがエラーを返したとき、例外を投げる", async () => {
    queryResult.current = { data: null, error: { message: "更新失敗" } };

    await expect(
      updateTask("1", { title: "a", description: null, status: "todo" }),
    ).rejects.toThrow("更新失敗");
  });
});

describe("deleteTask", () => {
  it("指定したIDのタスクを削除する", async () => {
    await deleteTask("1");

    expect(builder.delete).toHaveBeenCalled();
    expect(builder.eq).toHaveBeenCalledWith("id", "1");
  });

  it("Supabaseがエラーを返したとき、例外を投げる", async () => {
    queryResult.current = { data: null, error: { message: "削除失敗" } };

    await expect(deleteTask("1")).rejects.toThrow("削除失敗");
  });
});
