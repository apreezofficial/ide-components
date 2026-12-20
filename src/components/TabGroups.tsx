import { useEffect, useReducer, useState, type DragEvent } from "react";
import { CodeEditor, type CursorPosition } from "./CodeEditor";
import type { LineNumberMode } from "./LineNumbers";
import { languageFor } from "./highlight";
import {
  TAB_DRAG_TYPE,
  TabBar,
  type EditorTab,
  type TabDragPayload,
} from "./TabBar";

export interface EditorDocument {
  id: string;
  title: string;
  /** Starting text. Later edits are kept inside TabGroups. */
  content: string;
}

/** Asks TabGroups to open a document. Pass a new `nonce` each time. */
export interface OpenRequest {
  docId: string;
  /** Open as a preview tab (replaced by the next preview). Default false. */
  preview?: boolean;
  /** Move the caret to this 1-based line once the file is open. */
  line?: number;
  nonce: number;
}

/** Editor display settings passed to every editor group. */
export interface EditorOptions {
  tabSize?: number;
  fontSize?: number;
  lineNumbers?: boolean;
  activeLine?: boolean;
  /** "absolute" (default) or "relative" line numbers. */
  lineNumberMode?: LineNumberMode;
  /** Show the minimap beside each editor. Default false. */
  minimap?: boolean;
  /** Fold blocks by indentation. Default false. */
  folding?: boolean;
  /** Suggest words while typing. Default false. */
  autocomplete?: boolean;
  /** Keywords suggested first when autocomplete is on. */
  completions?: readonly string[];
  /** TypeScript and JavaScript intellisense. Default false. */
  intellisense?: boolean;
  /**
   * Which files form the TypeScript project. "workspace" (default) includes
   * every document, so imports resolve across groups. "group" includes only
   * the files open in each group.
   */
  project?: "workspace" | "group";
}

export interface TabGroupsProps {
  documents: EditorDocument[];
  /** Documents open when the component first mounts, in the first group. */
  initialOpenIds?: string[];
  /**
   * Starts with several editor groups side by side: each inner list is one
   * group's tabs, left to right. Overrides initialOpenIds.
   */
  initialGroups?: string[][];
  /** Opens a document when its request changes. */
  open?: OpenRequest | null;
  onChange?: (docId: string, content: string) => void;
  /** Called when the focused document changes (null when none is open). */
  onActiveChange?: (docId: string | null) => void;
  /** Called when the caret moves in the focused editor. */
  onCursorChange?: (docId: string, position: CursorPosition) => void;
  /** Display settings for every editor group (tab size, font size, gutter). */
  editor?: EditorOptions;
}

interface Group {
  id: string;
  tabIds: string[];
  activeId: string | null;
}

interface Layout {
  groups: Group[];
  activeGroupId: string;
  /** The one preview tab, if any. */
  previewId: string | null;
  dirtyIds: string[];
  /** Counter for new group ids. */
  seq: number;
}

type Action =
  | { type: "open"; docId: string; preview: boolean }
  | { type: "focusGroup"; groupId: string }
  | { type: "select"; groupId: string; docId: string }
  | { type: "close"; docId: string }
  | { type: "pin"; docId: string }
  | { type: "dirty"; docId: string }
  | { type: "move"; payload: TabDragPayload; toGroupId: string; toIndex: number }
  | { type: "split"; payload: TabDragPayload; targetGroupId: string; side: "left" | "right" };

function initLayout(groupTabs: string[][]): Layout {
  const groups = groupTabs.map((tabIds, i) => ({
    id: `group-${i + 1}`,
    tabIds,
    activeId: tabIds[0] ?? null,
  }));
  return {
    groups,
    activeGroupId: groups[0].id,
    previewId: null,
    dirtyIds: [],
    seq: groups.length + 1,
  };
}

/**
 * Removes a tab from its group and fixes that group's active tab.
 * An emptied group is dropped, unless it is the last group left.
 */
function detachTab(groups: Group[], tabId: string): Group[] {
  const updated = groups.map((g) => {
    if (!g.tabIds.includes(tabId)) return g;
    const index = g.tabIds.indexOf(tabId);
    const tabIds = g.tabIds.filter((t) => t !== tabId);
    const activeId =
      g.activeId === tabId ? (tabIds[Math.min(index, tabIds.length - 1)] ?? null) : g.activeId;
    return { ...g, tabIds, activeId };
  });
  const nonEmpty = updated.filter((g) => g.tabIds.length > 0);
  return nonEmpty.length > 0 ? nonEmpty : updated.slice(0, 1);
}

/** Makes sure the active group exists and every group has a valid active tab. */
function normalize(layout: Layout): Layout {
  const groups = layout.groups.map((g) => {
    if (g.activeId && g.tabIds.includes(g.activeId)) return g;
    return { ...g, activeId: g.tabIds[0] ?? null };
  });
  const activeGroupId = groups.some((g) => g.id === layout.activeGroupId)
    ? layout.activeGroupId
    : groups[0].id;
  return { ...layout, groups, activeGroupId };
}

function layoutReducer(state: Layout, action: Action): Layout {
  switch (action.type) {
    case "open": {
      const existing = state.groups.find((g) => g.tabIds.includes(action.docId));
      if (existing) {
        return normalize({
          ...state,
          activeGroupId: existing.id,
          groups: state.groups.map((g) =>
            g.id === existing.id ? { ...g, activeId: action.docId } : g,
          ),
        });
      }
      // Opening a new preview replaces the old one.
      let groups = state.groups;
      let previewId = state.previewId;
      if (action.preview && previewId) {
        groups = detachTab(groups, previewId);
        previewId = null;
      }
      const target = groups.some((g) => g.id === state.activeGroupId)
        ? state.activeGroupId
        : groups[0].id;
      groups = groups.map((g) =>
        g.id === target ? { ...g, tabIds: [...g.tabIds, action.docId], activeId: action.docId } : g,
      );
      return normalize({
        ...state,
        groups,
        activeGroupId: target,
        previewId: action.preview ? action.docId : previewId,
      });
    }

    case "focusGroup":
      return { ...state, activeGroupId: action.groupId };

    case "select":
      return normalize({
        ...state,
        activeGroupId: action.groupId,
        groups: state.groups.map((g) =>
          g.id === action.groupId ? { ...g, activeId: action.docId } : g,
        ),
      });

    case "close":
      return normalize({
        ...state,
        groups: detachTab(state.groups, action.docId),
        previewId: state.previewId === action.docId ? null : state.previewId,
      });

    case "pin":
      return state.previewId === action.docId ? { ...state, previewId: null } : state;

    case "dirty":
      return state.dirtyIds.includes(action.docId)
        ? state
        : { ...state, dirtyIds: [...state.dirtyIds, action.docId] };

    case "move": {
      const { tabId } = action.payload;
      const source = state.groups.find((g) => g.tabIds.includes(tabId));
      if (!source) return state;

      if (source.id === action.toGroupId) {
        // Reorder inside one group.
        const from = source.tabIds.indexOf(tabId);
        let to = action.toIndex;
        if (from < to) to -= 1;
        const tabIds = source.tabIds.filter((t) => t !== tabId);
        tabIds.splice(to, 0, tabId);
        return normalize({
          ...state,
          activeGroupId: action.toGroupId,
          groups: state.groups.map((g) =>
            g.id === source.id ? { ...g, tabIds, activeId: tabId } : g,
          ),
        });
      }

      // Move to another group.
      const groups = detachTab(state.groups, tabId).map((g) => {
        if (g.id !== action.toGroupId) return g;
        const tabIds = [...g.tabIds];
        tabIds.splice(Math.min(action.toIndex, tabIds.length), 0, tabId);
        return { ...g, tabIds, activeId: tabId };
      });
      return normalize({ ...state, groups, activeGroupId: action.toGroupId });
    }

    case "split": {
      const { tabId } = action.payload;
      const source = state.groups.find((g) => g.tabIds.includes(tabId));
      if (!source) return state;
      // Dropping the only tab of a group on its own edge changes nothing.
      if (source.id === action.targetGroupId && source.tabIds.length === 1) return state;

      const groups = detachTab(state.groups, tabId);
      const index = groups.findIndex((g) => g.id === action.targetGroupId);
      if (index === -1) return state;

      const newGroup: Group = {
        id: `group-${state.seq}`,
        tabIds: [tabId],
        activeId: tabId,
      };
      const next = [...groups];
      next.splice(action.side === "left" ? index : index + 1, 0, newGroup);
      return normalize({
        ...state,
        groups: next,
        activeGroupId: newGroup.id,
        seq: state.seq + 1,
      });
    }
  }
}

/** Which side of a group a drag is over, or null if it is in the middle. */
function edgeSide(e: DragEvent<HTMLElement>): "left" | "right" | null {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  if (x < 0.22) return "left";
  if (x > 0.78) return "right";
  return null;
}

/**
 * Editor groups. Open files as tabs, drag tabs to reorder or move them
 * between groups, and drop a tab on the left or right edge of a group to
 * split the editor.
 */
export function TabGroups({
  documents,
  initialOpenIds = [],
  initialGroups,
  open,
  onChange,
  onActiveChange,
  onCursorChange,
  editor = {},
}: TabGroupsProps) {
  const [reveal, setReveal] = useState<{ docId: string; line: number; nonce: number } | null>(null);
  const [state, dispatch] = useReducer(layoutReducer, initialGroups ?? [initialOpenIds], initLayout);

  // The document in the focused group, reported to the parent.
  const focusedDoc =
    state.groups.find((g) => g.id === state.activeGroupId)?.activeId ?? null;
  useEffect(() => {
    onActiveChange?.(focusedDoc);
    // Only report when the document actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedDoc]);
  const [contents, setContents] = useState<Record<string, string>>(() =>
    Object.fromEntries(documents.map((d) => [d.id, d.content])),
  );
  const [edge, setEdge] = useState<{ groupId: string; side: "left" | "right" } | null>(null);

  const titleOf = (id: string) => documents.find((d) => d.id === id)?.title ?? id;

  // Open requests from outside (for example, a file tree click).
  useEffect(() => {
    if (!open) return;
    dispatch({ type: "open", docId: open.docId, preview: open.preview ?? false });
    if (open.line) setReveal({ docId: open.docId, line: open.line, nonce: open.nonce });
    // Only a new nonce is a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open?.nonce]);

  const readPayload = (e: DragEvent): TabDragPayload | null => {
    if (!e.dataTransfer.types.includes(TAB_DRAG_TYPE)) return null;
    try {
      return JSON.parse(e.dataTransfer.getData(TAB_DRAG_TYPE)) as TabDragPayload;
    } catch {
      return null;
    }
  };

  return (
    <div className="flex h-full w-full min-h-0 min-w-0">
      {state.groups.map((group) => {
        const tabs: EditorTab[] = group.tabIds.map((id) => ({
          id,
          title: titleOf(id),
          dirty: state.dirtyIds.includes(id),
          preview: state.previewId === id,
        }));
        const isActive = group.id === state.activeGroupId;

        return (
          <section
            key={group.id}
            className="relative flex min-w-0 flex-1 basis-0 flex-col [&+&]:border-l"
            onFocus={() => dispatch({ type: "focusGroup", groupId: group.id })}
          >
            <TabBar
              tabs={tabs}
              activeId={group.activeId}
              groupId={group.id}
              onSelect={(docId) => dispatch({ type: "select", groupId: group.id, docId })}
              onClose={(docId) => dispatch({ type: "close", docId })}
              onPin={(docId) => dispatch({ type: "pin", docId })}
              onMoveTab={(payload, toIndex) =>
                dispatch({ type: "move", payload, toGroupId: group.id, toIndex })
              }
            />

            <div
              className="relative flex min-h-0 flex-1 flex-col"
              onDragOver={(e) => {
                if (!readPayload(e)) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                const side = edgeSide(e);
                setEdge(side ? { groupId: group.id, side } : null);
              }}
              onDragLeave={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const outside =
                  e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
                if (outside) setEdge(null);
              }}
              onDrop={(e) => {
                const payload = readPayload(e);
                if (!payload) return;
                e.preventDefault();
                setEdge(null);
                const side = edgeSide(e);
                if (side) dispatch({ type: "split", payload, targetGroupId: group.id, side });
              }}
            >
              {group.activeId ? (
                <CodeEditor
                  key={group.activeId}
                  value={contents[group.activeId] ?? ""}
                  onChange={(value) => {
                    const docId = group.activeId!;
                    setContents((c) => ({ ...c, [docId]: value }));
                    dispatch({ type: "dirty", docId });
                    onChange?.(docId, value);
                  }}
                  onCursorChange={(pos) => onCursorChange?.(group.activeId!, pos)}
                  language={languageFor(group.activeId)}
                  tabSize={editor.tabSize}
                  fontSize={editor.fontSize}
                  lineNumbers={editor.lineNumbers}
                  activeLine={editor.activeLine}
                  lineNumberMode={editor.lineNumberMode}
                  minimap={editor.minimap}
                  folding={editor.folding}
                  autocomplete={editor.autocomplete}
                  completions={editor.completions}
                  intellisense={editor.intellisense}
                  fileName={group.activeId}
                  projectFiles={
                    editor.project === "group"
                      ? Object.fromEntries(group.tabIds.map((id) => [id, contents[id] ?? ""]))
                      : contents
                  }
                  revealLine={
                    reveal && reveal.docId === group.activeId
                      ? { line: reveal.line, nonce: reveal.nonce }
                      : undefined
                  }
                />
              ) : (
                <div className="grid flex-1 place-items-center text-sm text-muted-foreground">Open a file to start editing</div>
              )}

              {edge?.groupId === group.id && (
                <div className={`pointer-events-none absolute inset-y-0 z-20 w-1/2 bg-primary/25 shadow-[inset_0_0_0_2px_var(--primary)] ${edge.side === "left" ? "left-0" : "right-0"}`} aria-hidden />
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
