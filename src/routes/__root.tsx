import type { ReactNode } from "react";
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
  useRouterState,
} from "@tanstack/react-router";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Menu,
  MoreHorizontal,
  Search,
  X,
  Play,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useProgress } from "@/store/progress";
import { LESSONS, getLessonsByTrack } from "@/data/lessons";
import appCss from "@/styles.css?url";
import { CatppuccinSwitcher } from "@/components/CatppuccinSwitcher";
import { applyCtpAccent, applyCtpFlavor, readCtpAccent, readCtpFlavor } from "@/lib/catppuccin";
import {
  getContinueHref,
  getContinueLesson,
  isAllComplete,
  NAV_PRIMARY,
  NAV_TOOLS,
  orderedTracks,
  trackLabel,
} from "@/lib/nav";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: "Prisma ORM 实战学习 · 系统路径",
      },
      {
        name: "description",
        content:
          "Prisma ORM 中文交互教程：学习路径、文档地图、讲解+源码+模拟 Demo、Schema 台与工坊闯关。",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <AppShell>
        <Outlet />
      </AppShell>
    </RootDocument>
  );
}

const CTP_BOOT =
  "(function(){try{var f=localStorage.getItem('prisma-learn-ctp-flavor');var a=localStorage.getItem('prisma-learn-ctp-accent');var okF=['mocha','macchiato','frappe','latte'];var okA=['teal','sapphire','blue','lavender','green','mauve','peach','pink'];if(okF.indexOf(f)<0)f='mocha';if(okA.indexOf(a)<0)a='teal';document.documentElement.setAttribute('data-ctp-flavor',f);document.documentElement.setAttribute('data-ctp-accent',a);}catch(e){document.documentElement.setAttribute('data-ctp-flavor','mocha');document.documentElement.setAttribute('data-ctp-accent','teal');}})();";

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" data-ctp-flavor="mocha" data-ctp-accent="teal">
      <head>
        <script dangerouslySetInnerHTML={{ __html: CTP_BOOT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [sidebarQ, setSidebarQ] = useState("");
  const completed = useProgress((s) => s.completed);
  const streak = useProgress((s) => s.streak);
  const progress = (() => {
    const n = LESSONS.filter((l) => completed.includes(l.slug)).length;
    return LESSONS.length ? Math.round((n / LESSONS.length) * 100) : 0;
  })();
  const cont = getContinueLesson(completed);
  const continueTo = getContinueHref(completed);
  const allDone = isAllComplete(completed);
  const moreRef = useRef<HTMLDivElement>(null);
  const activeLessonSlug = useRouterState({
    select: (s) => {
      const m = s.location.pathname.match(/\/lesson\/([^/]+)/);
      return m?.[1] ? decodeURIComponent(m[1]) : null;
    },
  });

  const contTrack = cont.track;
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const tr of orderedTracks()) init[tr] = tr === contTrack || tr === "基础";
    return init;
  });

  useEffect(() => {
    if (!activeLessonSlug) return;
    const lesson = LESSONS.find((l) => l.slug === activeLessonSlug);
    if (!lesson) return;
    setExpanded((prev) => ({ ...prev, [lesson.track]: true }));
  }, [activeLessonSlug]);

  useEffect(() => {
    if (!activeLessonSlug) return;
    const id = window.setTimeout(() => {
      const sel = `[data-lesson-slug="${activeLessonSlug.replace(/"/g, "")}"]`;
      document.querySelector(sel)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 50);
    return () => window.clearTimeout(id);
  }, [activeLessonSlug, expanded, open]);

  useEffect(() => {
    applyCtpFlavor(readCtpFlavor());
    applyCtpAccent(readCtpAccent());
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMoreOpen(false);
    }
    function onPointer(e: MouseEvent) {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [moreOpen]);

  const q = sidebarQ.trim().toLowerCase();
  const tracks = orderedTracks();

  const filteredByTrack = useMemo(() => {
    return tracks
      .map((track) => {
        let list = getLessonsByTrack(track);
        if (q) {
          list = list.filter(
            (l) =>
              l.title.toLowerCase().includes(q) ||
              l.summary.toLowerCase().includes(q) ||
              l.slug.includes(q),
          );
        }
        return { track, list };
      })
      .filter((g) => g.list.length > 0);
  }, [tracks, q]);

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:px-4">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-muted lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="打开课程目录"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex min-w-0 items-center gap-2 no-underline">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-fg">
              P
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block truncate font-display text-sm font-semibold text-fg">
                Prisma 实战
              </span>
              <span className="block truncate text-[10px] text-subtle">
                ORM · Schema · Client · Migrate
              </span>
            </span>
          </Link>

          <nav className="ml-2 hidden items-center gap-1 md:flex">
            {NAV_PRIMARY.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-muted no-underline transition-colors hover:bg-surface-2 hover:text-fg"
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            ))}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-fg"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
                更多
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {moreOpen ? (
                <div className="absolute left-0 top-full z-50 mt-1 w-52 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-soft">
                  {NAV_TOOLS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreOpen(false)}
                      className="flex items-start gap-2 px-3 py-2 text-sm text-fg no-underline hover:bg-surface-2"
                    >
                      <item.icon className="mt-0.5 h-4 w-4 text-primary" />
                      <span>
                        <span className="block font-medium">{item.label}</span>
                        {item.hint ? (
                          <span className="block text-[11px] text-muted">{item.hint}</span>
                        ) : null}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {streak > 0 ? (
              <span className="hidden font-mono text-[11px] text-muted sm:inline">
                连续 {streak} 天
              </span>
            ) : null}
            <div className="hidden items-center gap-2 sm:flex">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-3">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-muted">{progress}%</span>
            </div>
            <CatppuccinSwitcher />
            {continueTo.kind === "certificate" || allDone ? (
              <Link to="/certificate" className="no-underline">
                <span className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-fg">
                  结业
                </span>
              </Link>
            ) : (
              <Link
                to="/lesson/$slug"
                params={{ slug: cont.slug }}
                className="no-underline"
              >
                <span className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-fg">
                  <Play className="h-3.5 w-3.5" />
                  继续
                </span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl">
        {/* Desktop sidebar */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-border p-3 lg:block">
          <SidebarContent
            filteredByTrack={filteredByTrack}
            expanded={expanded}
            setExpanded={setExpanded}
            sidebarQ={sidebarQ}
            setSidebarQ={setSidebarQ}
            completed={completed}
            activeLessonSlug={activeLessonSlug}
          />
        </aside>

        {/* Mobile drawer */}
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/50"
              aria-label="关闭"
              onClick={() => setOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] flex-col bg-surface shadow-soft">
              <div className="flex h-14 items-center justify-between border-b border-border px-3">
                <span className="font-display text-sm font-semibold">课程目录</span>
                <button
                  type="button"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border"
                  onClick={() => setOpen(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <SidebarContent
                  filteredByTrack={filteredByTrack}
                  expanded={expanded}
                  setExpanded={setExpanded}
                  sidebarQ={sidebarQ}
                  setSidebarQ={setSidebarQ}
                  completed={completed}
                  activeLessonSlug={activeLessonSlug}
                  onNavigate={() => setOpen(false)}
                />
              </div>
            </div>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-3 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  filteredByTrack,
  expanded,
  setExpanded,
  sidebarQ,
  setSidebarQ,
  completed,
  activeLessonSlug,
  onNavigate,
}: {
  filteredByTrack: { track: (typeof LESSONS)[number]["track"]; list: typeof LESSONS }[];
  expanded: Record<string, boolean>;
  setExpanded: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  sidebarQ: string;
  setSidebarQ: (v: string) => void;
  completed: string[];
  activeLessonSlug: string | null;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
        <input
          value={sidebarQ}
          onChange={(e) => setSidebarQ(e.target.value)}
          placeholder="搜索课程…"
          className="h-9 w-full rounded-md border border-border bg-bg pl-8 pr-2 text-sm text-fg placeholder:text-subtle"
        />
      </div>

      <Link
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted no-underline hover:bg-surface-2 hover:text-fg"
      >
        <BookOpen className="h-4 w-4" />
        全部路径
      </Link>

      {filteredByTrack.map(({ track, list }) => {
        const openTrack = expanded[track] ?? false;
        const done = list.filter((l) => completed.includes(l.slug)).length;
        return (
          <div key={track}>
            <button
              type="button"
              onClick={() => setExpanded((e) => ({ ...e, [track]: !openTrack }))}
              className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-xs font-medium text-muted hover:bg-surface-2 hover:text-fg"
            >
              {openTrack ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="min-w-0 flex-1 truncate">{trackLabel(track)}</span>
              <span className="font-mono text-[10px] text-subtle">
                {done}/{list.length}
              </span>
            </button>
            {openTrack ? (
              <ul className="mt-0.5 space-y-0.5 border-l border-border ml-3 pl-2">
                {list.map((lesson) => {
                  const active = activeLessonSlug === lesson.slug;
                  const isDone = completed.includes(lesson.slug);
                  return (
                    <li key={lesson.slug}>
                      <Link
                        to="/lesson/$slug"
                        params={{ slug: lesson.slug }}
                        data-lesson-slug={lesson.slug}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-start gap-1.5 rounded-md px-2 py-1.5 text-[13px] no-underline transition-colors",
                          active
                            ? "bg-primary-soft text-primary"
                            : "text-muted hover:bg-surface-2 hover:text-fg",
                        )}
                      >
                        {isDone ? (
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        ) : (
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-subtle" />
                        )}
                        <span className="min-w-0 leading-snug">{lesson.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
