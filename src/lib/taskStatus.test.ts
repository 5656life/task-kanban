import { describe, expect, it } from "vitest";
import { statusDotClass, statusOptions } from "@/lib/taskStatus";

describe("ステータス定義", () => {
  it("列の表示順は Todo → In Progress → Done になる", () => {
    expect(statusOptions).toEqual([
      { value: "todo", label: "Todo" },
      { value: "in_progress", label: "In Progress" },
      { value: "done", label: "Done" },
    ]);
  });

  it("すべてのステータスに異なる色が割り当てられている", () => {
    const classes = statusOptions.map(({ value }) => statusDotClass[value]);

    expect(classes.every(Boolean)).toBe(true);
    expect(new Set(classes).size).toBe(statusOptions.length);
  });
});
