// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import LogoBadge from "./LogoBadge";

vi.mock("@/assets/terma-logo.svg?react", () => ({ default: (props: React.SVGProps<SVGSVGElement>) => <svg {...props} /> }));
afterEach(cleanup);

test("bare brand mark is fifty percent larger", () => {
  const { container } = render(<LogoBadge bare size={20} />);
  expect(container.querySelector("svg")!.style.width).toBe("120px");
  expect(container.querySelector("svg")!.style.height).toBe("120px");
});

test("sidebar tile and mark retain their size", () => {
  const { container } = render(<LogoBadge size={20} />);
  expect((container.firstElementChild as HTMLElement).style.width).toBe("80px");
  expect(container.querySelector("svg")!.style.height).toBe("49.6px");
});
