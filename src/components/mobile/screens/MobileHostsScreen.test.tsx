import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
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

test("host management stays flat, alphabetical, and vault scoped", () => {
  useConnectionStore.setState({ connections: [host("z-pin", { pinned: true }), host("a-recent", { last_used_at: "2026-12-19" }), host("other", { vault_id: "elsewhere" })] });
  const { container } = render(<MobileHostsScreen />);
  expect(ids(container)).toEqual(["a-recent", "z-pin"]);
  expect(container.querySelector("[data-mobile-host-section]")).toBeNull();
  expect(container.querySelector("[data-mobile-vault-categories]")).toBeNull();
  fireEvent.click(within(container).getByText("a-recent"));
  expect(connect).toHaveBeenCalledWith("a-recent");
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

test("Groups opens the existing folder navigation with large rows", async () => {
  useFolderStore.setState({ folders: [folder("GroupsRoot")] });
  useConnectionStore.setState({ connections: [host("root"), host("filed", { folder_id: "GroupsRoot" })] });
  const { container } = render(<MobileHostsScreen groups />);
  expect(container.querySelector("[data-mobile-folder-chip]")).toBeNull();
  expect(ids(container)).toEqual([]);
  fireEvent.click(within(container.querySelector('[data-mobile-folder]') as HTMLElement).getByText("GroupsRoot"));
  await act(async () => {});
  expect(ids(container)).toEqual(["filed"]);
});

test("unnamed host card shows its address only once", () => {
  useConnectionStore.setState({ connections: [host("unnamed", { name: "", port: 2222 })] });
  const { container } = render(<MobileHostsScreen />);
  expect(within(container).getAllByText("root@unnamed.example:2222")).toHaveLength(1);
  expect(container.textContent).not.toContain("root@unnamed.example:2222root@");
});
