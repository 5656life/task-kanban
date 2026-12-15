import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import KanbanBoard from "@/components/KanbanBoard";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/tasks";
import type { Task, TaskInput } from "@/types/task";

vi.mock("@/lib/tasks", () => ({
  fetchTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: "1",
  title: "牛乳を買う",
  description: null,
  status: "todo",
  created_at: "2026-11-20T00:00:00Z",
  ...overrides,
});

let nextId = 100;

beforeEach(() => {
  cleanup();
  vi.resetAllMocks();
  nextId = 100;
  vi.mocked(createTask).mockImplementation(async (input: TaskInput) => ({
    ...input,
    id: String(nextId++),
    created_at: "2026-11-20T01:00:00Z",
  }));
  vi.mocked(updateTask).mockImplementation(
    async (id: string, input: TaskInput) => ({
      ...input,
      id,
      created_at: "2026-11-20T00:00:00Z",
    }),
  );
  vi.mocked(deleteTask).mockResolvedValue(undefined);
});

const column = (name: string) => screen.getByRole("region", { name });

const renderBoard = async (tasks: Task[]) => {
  vi.mocked(fetchTasks).mockResolvedValue(tasks);
  render(<KanbanBoard />);
  await waitFor(() =>
    expect(screen.queryByText("読み込み中…")).toBeNull(),
  );
};

describe("一覧表示", () => {
  it("取得中は読み込み中を表示する", () => {
    vi.mocked(fetchTasks).mockReturnValue(new Promise(() => {}));
    render(<KanbanBoard />);

    expect(screen.getByText("読み込み中…")).toBeTruthy();
  });

  it("タスクをステータスごとの列に表示する", async () => {
    await renderBoard([
      makeTask({ id: "1", title: "A", status: "todo" }),
      makeTask({ id: "2", title: "B", status: "in_progress" }),
      makeTask({ id: "3", title: "C", status: "done" }),
    ]);

    expect(within(column("Todo")).getByText("A")).toBeTruthy();
    expect(within(column("In Progress")).getByText("B")).toBeTruthy();
    expect(within(column("Done")).getByText("C")).toBeTruthy();
  });

  it("タスクが0件のとき、各列に「タスクはありません」を表示する", async () => {
    await renderBoard([]);

    expect(screen.getAllByText("タスクはありません")).toHaveLength(3);
  });

  it("取得に失敗したとき、エラーメッセージを表示する", async () => {
    vi.mocked(fetchTasks).mockRejectedValue(new Error("接続エラー"));
    render(<KanbanBoard />);

    expect((await screen.findByRole("alert")).textContent).toContain("タスクの取得に失敗しました");
  });
});

describe("追加", () => {
  const addTask = (title: string) => {
    const form = screen.getByRole("form", { name: "タスクを追加" });
    fireEvent.change(within(form).getByLabelText("タイトル"), {
      target: { value: title },
    });
    fireEvent.click(within(form).getByRole("button", { name: "追加" }));
  };

  it("タイトルを入力して追加すると、すぐに Todo 列へ表示される", async () => {
    await renderBoard([]);

    addTask("新しいタスク");

    expect(
      await within(column("Todo")).findByText("新しいタスク"),
    ).toBeTruthy();
    expect(createTask).toHaveBeenCalledWith({
      title: "新しいタスク",
      description: null,
      status: "todo",
    });
  });

  it("追加後は入力欄が空に戻る", async () => {
    await renderBoard([]);

    addTask("新しいタスク");

    await screen.findByText("新しいタスク");
    const form = screen.getByRole("form", { name: "タスクを追加" });
    expect(
      (within(form).getByLabelText("タイトル") as HTMLInputElement).value,
    ).toBe("");
  });

  it("ステータスを In Progress にして追加すると、In Progress 列へ表示される", async () => {
    await renderBoard([]);
    const form = screen.getByRole("form", { name: "タスクを追加" });
    fireEvent.change(within(form).getByLabelText("タイトル"), {
      target: { value: "作業中" },
    });
    fireEvent.change(within(form).getByLabelText("ステータス"), {
      target: { value: "in_progress" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "追加" }));

    expect(
      await within(column("In Progress")).findByText("作業中"),
    ).toBeTruthy();
  });

  it.each(["", "   "])(
    "タイトルが空または空白のみ(%j)のとき、追加されずエラーを表示する",
    async (title) => {
      await renderBoard([]);

      addTask(title);

      expect((await screen.findByRole("alert")).textContent).toContain("タイトルを入力してください");
      expect(createTask).not.toHaveBeenCalled();
    },
  );

  it("1文字のタイトルでも追加できる", async () => {
    await renderBoard([]);

    addTask("a");

    expect(
      await within(column("Todo")).findByText("a"),
    ).toBeTruthy();
  });

  it("追加に失敗したとき、エラーを表示し一覧は変わらない", async () => {
    vi.mocked(createTask).mockRejectedValue(new Error("追加失敗"));
    await renderBoard([]);

    addTask("失敗するタスク");

    expect((await screen.findByRole("alert")).textContent).toContain("タスクの追加に失敗しました");
    expect(screen.queryByText("失敗するタスク")).toBeNull();
  });
});

describe("編集", () => {
  const startEdit = (title: string) => {
    const card = screen.getByRole("article", { name: title });
    fireEvent.click(within(card).getByRole("button", { name: "編集" }));
    return card;
  };

  it("タイトルを編集して保存すると、すぐに一覧へ反映される", async () => {
    await renderBoard([makeTask({ title: "旧タイトル" })]);

    const card = startEdit("旧タイトル");
    fireEvent.change(within(card).getByLabelText("タイトル"), {
      target: { value: "新タイトル" },
    });
    fireEvent.click(within(card).getByRole("button", { name: "保存" }));

    expect(await screen.findByText("新タイトル")).toBeTruthy();
    expect(screen.queryByText("旧タイトル")).toBeNull();
    expect(updateTask).toHaveBeenCalledWith("1", {
      title: "新タイトル",
      description: null,
      status: "todo",
    });
  });

  it("説明を編集して保存すると、カードに説明が表示される", async () => {
    await renderBoard([makeTask({ title: "A" })]);

    const card = startEdit("A");
    fireEvent.change(within(card).getByLabelText("説明"), {
      target: { value: "詳細メモ" },
    });
    fireEvent.click(within(card).getByRole("button", { name: "保存" }));

    expect(await screen.findByText("詳細メモ")).toBeTruthy();
  });

  it.each([
    ["順方向", "todo", "in_progress", "In Progress"],
    ["順方向", "in_progress", "done", "Done"],
    ["逆方向", "done", "in_progress", "In Progress"],
    ["逆方向", "in_progress", "todo", "Todo"],
  ] as const)(
    "ステータスを%s(%s→%s)に変更して保存すると、%s 列へ移動する",
    async (_direction, from, to, columnName) => {
      await renderBoard([makeTask({ title: "移動するタスク", status: from })]);

      const card = startEdit("移動するタスク");
      fireEvent.change(within(card).getByLabelText("ステータス"), {
        target: { value: to },
      });
      fireEvent.click(within(card).getByRole("button", { name: "保存" }));

      expect(
        await within(column(columnName)).findByText("移動するタスク"),
      ).toBeTruthy();
    },
  );

  it("タイトルを空にして保存しようとすると、更新されずエラーを表示する", async () => {
    await renderBoard([makeTask({ title: "A" })]);

    const card = startEdit("A");
    fireEvent.change(within(card).getByLabelText("タイトル"), {
      target: { value: "" },
    });
    fireEvent.click(within(card).getByRole("button", { name: "保存" }));

    expect((await screen.findByRole("alert")).textContent).toContain("タイトルを入力してください");
    expect(updateTask).not.toHaveBeenCalled();
  });

  it("キャンセルすると、変更は破棄され元のタイトルのまま表示される", async () => {
    await renderBoard([makeTask({ title: "元のタイトル" })]);

    const card = startEdit("元のタイトル");
    fireEvent.change(within(card).getByLabelText("タイトル"), {
      target: { value: "変更中" },
    });
    fireEvent.click(within(card).getByRole("button", { name: "キャンセル" }));

    expect(screen.getByText("元のタイトル")).toBeTruthy();
    expect(screen.queryByText("変更中")).toBeNull();
    expect(updateTask).not.toHaveBeenCalled();
  });

  it("更新に失敗したとき、エラーを表示し元の表示のままになる", async () => {
    vi.mocked(updateTask).mockRejectedValue(new Error("更新失敗"));
    await renderBoard([makeTask({ title: "元のタイトル" })]);

    const card = startEdit("元のタイトル");
    fireEvent.change(within(card).getByLabelText("タイトル"), {
      target: { value: "変更後" },
    });
    fireEvent.click(within(card).getByRole("button", { name: "保存" }));

    expect((await screen.findByRole("alert")).textContent).toContain("タスクの更新に失敗しました");
    expect(screen.queryByText("変更後")).toBeNull();
  });
});

describe("削除", () => {
  const clickDelete = (title: string) => {
    const card = screen.getByRole("article", { name: title });
    fireEvent.click(within(card).getByRole("button", { name: "削除" }));
  };

  it("削除ボタンを押すと、確認ダイアログが表示される", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);
    await renderBoard([makeTask({ title: "A" })]);

    clickDelete("A");

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy.mock.calls[0][0]).toContain("A");
  });

  it("確認ダイアログでOKすると、すぐに一覧から消える", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await renderBoard([makeTask({ id: "1", title: "A" })]);

    clickDelete("A");

    await waitFor(() =>
      expect(screen.queryByText("A")).toBeNull(),
    );
    expect(deleteTask).toHaveBeenCalledWith("1");
  });

  it("確認ダイアログでキャンセルすると、削除されず一覧に残る", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    await renderBoard([makeTask({ title: "A" })]);

    clickDelete("A");

    expect(screen.getByText("A")).toBeTruthy();
    expect(deleteTask).not.toHaveBeenCalled();
  });

  it("削除に失敗したとき、エラーを表示しタスクは一覧に残る", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(deleteTask).mockRejectedValue(new Error("削除失敗"));
    await renderBoard([makeTask({ title: "A" })]);

    clickDelete("A");

    expect((await screen.findByRole("alert")).textContent).toContain("タスクの削除に失敗しました");
    expect(screen.getByText("A")).toBeTruthy();
  });
});
