import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, within, waitFor } from "@testing-library/react";
import MobileHostsScreen from "./MobileHostsScreen";
import { useConnectionStore } from "@/stores/connectionStore";
import { useFolderStore } from "@/stores/folderStore";
import { useVaultStore } from "@/stores/vaultStore";
import { useTeamStore } from "@/stores/teamStore";
import { useTeamObjectPrefsStore } from "@/stores/teamObjectPrefsStore";
import { useMobileNavStore } from "@/stores/mobileNavStore";
import { initialMobileNavState } from "@/stores/mobileNavCore";
import type { Connection, Folder } from "@/types";

const { connect } = vi.hoisted(() => ({ connect: vi.fn() }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }), initReactI18next: { type: "3rdParty", init: () => {} } }));
vi.mock("@iconify/react", () => ({ Icon: () => null }));
vi.mock("../useOpenHost", () => ({ useOpenHost: () => connect }));
vi.mock("../MobileRemoteDeviceSessions", () => ({ default: () => null }));
vi.mock("@/components/hosts/TeamSessions", () => ({ TeamSessions: () => null }));
vi.mock("../MobileHeader", () => ({ MobileLargeTopBar: () => null, MobileLargeTitle: () => null }));
vi.mock("../sheets/FolderActionsSheet", () => ({ default: ({ folder }: { folder: Folder }) => <div data-folder-sheet={folder.id} /> }));

const host = (id: string, extra: Partial<Connection> = {}) => ({
  id, name: id, host: `${id}.example`, port: 22, username: "root", tags: [],
  vault_id: "personal", last_used_at: null, ...extra,
} as Connection);
const folder = (id: string, parent?: string) => ({
  id, name: id, object_type: "connection", vault_id: "personal", parent_folder_id: parent,
} as Folder);
const ids = (node: ParentNode) => [...node.querySelectorAll("[data-mobile-host]")].map((el) => el.getAttribute("data-mobile-host"));

beforeEach(() => {
  connect.mockClear();
  useVaultStore.setState({ vaults: [{ id: "personal", name: "Personal" }], selectedVaultIds: ["personal"] });
  useTeamStore.setState({ teams: [] });
  useTeamObjectPrefsStore.setState({ prefs: {} });
  useConnectionStore.setState({ connections: [], teamConnections: {} });
  useFolderStore.setState({ folders: [], teamFolders: {} });
  useMobileNavStore.setState({ ...initialMobileNavState, hostSearch: "" });
});
afterEach(cleanup);

test("root sections use effective pins, cap recents by last use, and list each host once", () => {
  const recent = Array.from({ length: 7 }, (_, i) => host(`recent-${i}`, { last_used_at: `2026-12-${10 + i}T12:00:00.000Z` }));
  useConnectionStore.setState({ connections: [host("z-pin", { pinned: true }), ...recent, host("a-unused"), host("other-vault", { vault_id: "elsewhere" })] });
  const { container } = render(<MobileHostsScreen />);
  expect(container.querySelector("[data-mobile-hosts-scroll]")!.classList.contains("mobile-nav-scroll")).toBe(true);
  const section = (key: string) => container.querySelector(`[data-mobile-host-section="${key}"]`)!;
  expect(ids(section("pinned"))).toEqual(["z-pin"]);
  expect(ids(section("recent"))).toEqual(["recent-6", "recent-5", "recent-4", "recent-3", "recent-2"]);
  expect(ids(section("all"))).toEqual(["a-unused", "recent-0", "recent-1"]);
  fireEvent.click(within(section("recent") as HTMLElement).getByText("recent-6"));
  expect(connect).toHaveBeenCalledWith("recent-6");
});

test("empty pinned/recent sections are omitted; search stays flat", () => {
  useConnectionStore.setState({ connections: [host("a"), host("z", { pinned: true })] });
  const { container } = render(<MobileHostsScreen />);
  expect(container.querySelector('[data-mobile-host-section="recent"]')).toBeNull();
  act(() => useConnectionStore.setState({ connections: [host("a"), host("z")] }));
  expect(container.querySelector('[data-mobile-host-section="pinned"]')).toBeNull();
  act(() => useMobileNavStore.getState().setHostSearch("example"));
  expect(container.querySelector("[data-mobile-host-section]")).toBeNull();
  expect(ids(container)).toEqual(["a", "z"]);
});

test("team pin overrides are reactive", () => {
  useTeamStore.setState({ teams: [{ id: "team" }] as never });
  useVaultStore.setState({ vaults: [{ id: "team", name: "Team", teamId: "team" }], selectedVaultIds: ["team"] });
  useConnectionStore.setState({ teamConnections: { team: [host("team-pin", { vault_id: "team", pinned: true }), host("personal-pin", { vault_id: "team" })] } });
  useTeamObjectPrefsStore.setState({ prefs: { team: { "team-pin": { pinned: false }, "personal-pin": { pinned: true } } } as never });
  const { container } = render(<MobileHostsScreen />);
  expect(ids(container.querySelector('[data-mobile-host-section="pinned"]')!)).toEqual(["personal-pin"]);
  act(() => useTeamObjectPrefsStore.setState({ prefs: {} }));
  expect(ids(container.querySelector('[data-mobile-host-section="pinned"]')!)).toEqual(["team-pin"]);
});

test("root folder chips retain long-press and accessible actions; folder lists stay flat", async () => {
  useFolderStore.setState({ folders: [folder("Prod"), folder("Nested", "Prod")] });
  useConnectionStore.setState({ connections: [host("root"), host("filed", { folder_id: "Prod", pinned: true })] });
  const { container } = render(<MobileHostsScreen />);
  const chip = container.querySelector('[data-mobile-folder-chip="Prod"]')!;
  expect(container.querySelector("[data-mobile-folder-categories]")?.className).toContain("overflow-x-auto");
  fireEvent.contextMenu(within(chip as HTMLElement).getByText("Prod"));
  expect(container.querySelector('[data-folder-sheet="Prod"]')).toBeTruthy();
  fireEvent.click(within(chip as HTMLElement).getByRole("button", { name: "common.action.moreOptions: Prod" }));
  expect(container.querySelector('[data-folder-sheet="Prod"]')).toBeTruthy();
  // Long-press consumes the click on release; the next tap navigates.
  const open = within(chip as HTMLElement).getByText("Prod");
  fireEvent.click(open);
  fireEvent.click(open);
  await act(async () => {});
  expect(ids(container)).toEqual(["filed"]);
  expect(container.querySelector("[data-mobile-host-section]")).toBeNull();
  expect(container.querySelector("[data-mobile-folder-chip]")).toBeNull();
  expect(container.querySelector("[data-mobile-folder]")?.textContent).toContain("Nested");
});


test("former tab chips appear only at root without search, and return after navigating home", async () => {
  useFolderStore.setState({ folders: [folder("ChipRoot"), folder("ChipNested", "ChipRoot")] });
  const { container } = render(<MobileHostsScreen />);
  const chips = () => container.querySelector("[data-mobile-vault-categories]");
  expect(chips()).not.toBeNull();
  expect(container.querySelector("[data-more-page]")).toBeNull();
  act(() => useMobileNavStore.getState().setHostSearch("server"));
  expect(chips()).toBeNull();
  act(() => useMobileNavStore.getState().setHostSearch(""));
  expect(chips()).not.toBeNull();
  fireEvent.click(within(container.querySelector('[data-mobile-folder-chip="ChipRoot"]') as HTMLElement).getByText("ChipRoot"));
  await waitFor(() => expect(chips()).toBeNull());
  act(() => useMobileNavStore.getState().setHostSearch("nested"));
  expect(chips()).toBeNull();
  act(() => useMobileNavStore.getState().setHostSearch(""));
  expect(chips()).toBeNull();
  fireEvent.click(within(container.querySelector("[data-folder-breadcrumb]") as HTMLElement).getByText("mobile.folders.home"));
  await waitFor(() => expect(chips()).not.toBeNull());
});
