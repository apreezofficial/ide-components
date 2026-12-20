import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, Boxes, Hash, Menu } from "lucide-react";
import { Drawer } from "@/components/Overlay";
import { ThemePicker } from "@/theme";
import { cn } from "@/lib/utils";

export interface NavSection {
  id: string;
  title: string;
}

/** Sidebar groups, in order. Sections not listed fall into "More". */
const NAV_GROUPS: { title: string; ids: string[] }[] = [
  { title: "Foundations", ids: ["primitives", "level-2"] },
  {
    title: "Editor",
    ids: ["code-editor", "line-numbers", "minimap", "code-folding", "autocomplete", "intellisense", "multi-file", "tab-bar", "tab-groups", "split-pane"],
  },
  { title: "Workspace", ids: ["file-tree", "terminal", "status-bar", "search", "command-palette", "level-3", "ide"] },
  { title: "Dialogs and menus", ids: ["overlays", "menus", "settings", "login", "import"] },
  { title: "Tools and AI", ids: ["level-4", "level-5", "ai"] },
];

/** Sections in nav order, so the page reads in the same order as the sidebar. */
export function orderSections<T extends { id: string }>(sections: T[]): T[] {
  const order = NAV_GROUPS.flatMap((g) => g.ids);
  const rank = (id: string) => {
    const i = order.indexOf(id);
    return i === -1 ? order.length : i;
  };
  return [...sections].sort((a, b) => rank(a.id) - rank(b.id));
}

/** Which section is under the top of the page, for highlighting in the nav. */
function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState("intro");
  const key = ids.join(",");
  useEffect(() => {
    const els = ["intro", ...ids]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-72px 0px -65% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

function NavLinks({ sections, active, onNavigate }: { sections: NavSection[]; active: string; onNavigate?: () => void }) {
  const byId = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);
  const listed = new Set(NAV_GROUPS.flatMap((g) => g.ids));
  const more = sections.filter((s) => !listed.has(s.id));
  const groups = [
    ...NAV_GROUPS.map((g) => ({ title: g.title, items: g.ids.map((id) => byId.get(id)).filter((s): s is NavSection => !!s) })),
    ...(more.length ? [{ title: "More", items: more }] : []),
  ].filter((g) => g.items.length > 0);

  const link = (id: string, title: string) => (
    <a
      key={id}
      href={`#${id}`}
      onClick={onNavigate}
      aria-current={active === id ? "location" : undefined}
      className={cn(
        "group relative block rounded-lg px-3 py-1.5 text-[13px] transition-colors",
        active === id
          ? "bg-brand/10 font-medium text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-brand"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {title}
    </a>
  );

  return (
    <nav aria-label="Components" className="flex flex-col gap-5">
      <div>{link("intro", "Introduction")}</div>
      {groups.map((g) => (
        <div key={g.title} className="flex flex-col gap-0.5">
          <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">{g.title}</div>
          {g.items.map((s) => link(s.id, s.title))}
        </div>
      ))}
    </nav>
  );
}

/** Page frame: sticky header, a navigation column on wide screens and a drawer on small ones. */
export function DocsFrame({ sections, children }: { sections: NavSection[]; children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false);
  const active = useActiveSection(sections.map((s) => s.id));
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-3 sm:px-5">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setNavOpen(true)}
            className="inline-flex size-9 items-center justify-center rounded-lg border bg-card/60 text-foreground hover:bg-accent lg:hidden"
          >
            <Menu className="size-4" />
          </button>
          <a href="#intro" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="inline-flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-2 text-primary-foreground shadow-soft">
              <Boxes className="size-4" />
            </span>
            <span className="text-[15px]">ide-components</span>
          </a>
          <span className="hidden rounded-full border bg-card/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline">v0.1</span>
          <div className="ml-auto flex items-center gap-2">
            <ThemePicker className="w-[8.5rem]" />
            <a
              href="https://github.com/apreezofficial/ide-components"
              target="_blank"
              rel="noreferrer"
              className="hidden h-9 items-center gap-1.5 rounded-lg border bg-card/60 px-3 text-sm text-foreground hover:bg-accent sm:inline-flex"
            >
              GitHub <ArrowUpRight className="size-3.5 text-muted-foreground" />
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r px-3 py-6 lg:block">
          <NavLinks sections={sections} active={active} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>

      <Drawer open={navOpen} onClose={() => setNavOpen(false)} side="left" width={300} title="Components">
        <NavLinks sections={sections} active={active} onNavigate={() => setNavOpen(false)} />
      </Drawer>
    </div>
  );
}

/** The top of the page: name, a one-line pitch, and the stack. */
export function Hero({ children }: { children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border bg-card/40 px-5 py-10 sm:px-10 sm:py-14">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gradient-to-br from-brand/30 to-brand-2/20 blur-3xl"
      />
      <div className="relative">
        <div className="mb-4 flex flex-wrap gap-2">
          {["React 19", "TypeScript", "Tailwind v4", "Base UI"].map((t) => (
            <span key={t} className="rounded-full border bg-background/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {t}
            </span>
          ))}
        </div>
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Build your own{" "}
          <span className="bg-gradient-to-r from-brand to-brand-2 bg-clip-text text-transparent">IDE</span>
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
          Editor, file tree, tabs, terminal, git, AI chat and more. Each section below has the props and a live example.
        </p>
        {children}
      </div>
    </div>
  );
}

export interface PropRow {
  name: string;
  type: string;
  description: string;
}

/** Props as a table on wide screens and as stacked cards on small ones. */
export function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-card/70 text-left text-xs text-muted-foreground">
              <th className="w-[26%] px-4 py-2.5 font-medium">Name</th>
              <th className="w-[30%] px-4 py-2.5 font-medium">Type</th>
              <th className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.name} className="border-t align-top">
                <td className="px-4 py-3">
                  <code className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[12px] break-words">{p.name}</code>
                </td>
                <td className="px-4 py-3">
                  <code className="font-mono text-[12px] break-words text-brand-2">{p.type}</code>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-2 md:hidden">
        {rows.map((p) => (
          <li key={p.name} className="rounded-xl border bg-card/50 p-3.5">
            <code className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[12px] break-words">{p.name}</code>
            <div className="mt-2">
              <code className="font-mono text-[12px] break-words text-brand-2">{p.type}</code>
            </div>
            <p className="mt-1.5 text-[13px] text-muted-foreground">{p.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One documented component: title, summary, props, and a live example. */
export function SectionBlock({
  id,
  title,
  summary,
  props,
  children,
}: {
  id: string;
  title: string;
  summary: string;
  props: PropRow[];
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t pt-12 first:border-t-0 first:pt-0">
      <h2 className="group flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-[28px]">
        {title}
        <a
          href={`#${id}`}
          aria-label={`Link to ${title}`}
          className="text-muted-foreground/0 transition-colors group-hover:text-muted-foreground"
        >
          <Hash className="size-4" />
        </a>
      </h2>
      <p className="mt-2 max-w-3xl text-pretty text-[15px] text-muted-foreground">{summary}</p>
      <h3 className="mt-8 mb-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Props</h3>
      <PropsTable rows={props} />
      <h3 className="mt-8 mb-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Example</h3>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}
