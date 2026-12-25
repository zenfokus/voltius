import { expect, test, vi } from "vitest";
vi.mock("@/i18n", () => ({ default: { t: (key: string) => key } }));

import { hostCardSubtitle } from "./hostCardSubtitle";

const host = { id: "host", name: "", username: "root", host: "example.org", port: 22 };

test("unnamed hosts and session labels do not repeat the address", () => {
  for (const port of [22, 2222]) {
    const c = { ...host, port };
    const title = `root@example.org:${port}`;
    expect(hostCardSubtitle(c, title)).toBe("");
    expect(hostCardSubtitle({ ...c, name: title }, title)).toBe("");
  }
  expect(hostCardSubtitle(host, "root@example.org")).toBe("");
});

test("distinct host and session titles retain the address", () => {
  expect(hostCardSubtitle(host, "Production")).toBe("root@example.org");
  expect(hostCardSubtitle({ ...host, port: 2222 }, "Shell")).toBe("root@example.org:2222");
  expect(hostCardSubtitle({ ...host, host: "" }, "Local")).toBe("");
});
