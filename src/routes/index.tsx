import { createFileRoute, Link } from "@tanstack/react-router";
import { LESSONS, getLessonsByTrack } from "@/data/lessons";
import { useProgress } from "@/store/progress";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Sparkles,
  Search,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import {
  completedCount,
  getContinueLesson,
  isAllComplete,
  orderedTracks,
  progressPercent,
  TRACK_META,
  trackLabel,
} from "@/lib/nav";

export const Route = createFileRoute("/")({
  component: HomePage,
});

type TrackFilter = "全部" | (typeof LESSONS)[number]["track"];

function HomePage() {
  const completed = useProgress((s) => s.completed);
  const quizScores = useProgress((s) => s.quizScores);
  const streak = useProgress((s) => s.streak);
  const [q, setQ] = useState("");
  const [track, setTrack] = useState<TrackFilter>("全部");

  const progress = progressPercent(completed);
  const doneCount = completedCount(completed);
  const cont = getContinueLesson(completed);
  const contIdx = LESSONS.findIndex((l) => l.slug === cont.slug);
  const allDone = isAllComplete(completed);

  const filtered = useMemo(() => {
    let list = track === "全部" ? LESSONS : getLessonsByTrack(track);
    const s = q.trim().toLowerCase();
    if (s) {
      list = list.filter(
        (l) =>
          l.title.toLowerCase().includes(s) ||
          l.summary.toLowerCase().includes(s) ||
          l.slug.includes(s),
      );
    }
    return list;
  }, [q, track]);

  const pathCards = orderedTracks().map((t) => {
    const list = getLessonsByTrack(t);
    const done = list.filter((l) => completed.includes(l.slug)).length;
    return {
      track: t,
      ...TRACK_META[t],
      done,
      total: list.length,
      pct: list.length ? Math.round((done / list.length) * 100) : 0,
    };
  });

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <section className="relative overflow-hidden rounded-xl border border-border bg-surface px-5 py-8 sm:px-8 sm:py-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(600px 200px at 10% -10%, color-mix(in oklab, var(--color-primary) 18%, transparent), transparent 70%)",
          }}
        />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg/60 px-2.5 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              v1 · Schema · Client · Migrate
            </p>
            {streak > 0 ? (
              <span className="rounded-full bg-surface-3 px-2.5 py-1 font-mono text-xs text-muted">
                连续 {streak} 天
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-balance text-fg sm:text-4xl">
            带你系统学 Prisma ORM
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
            讲解 → 对照源码与交互 Demo → 测验（≥80% 掌握）。对照{" "}
            <Link to="/docs" className="text-primary no-underline hover:underline">
              文档地图
            </Link>
            ，需要时再查速查表与工坊。
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {allDone ? (
              <Link to="/certificate" className="no-underline">
                <Button size="lg" className="w-full sm:w-auto">
                  领取结业证明
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link to="/lesson/$slug" params={{ slug: cont.slug }} className="no-underline">
                <Button size="lg" className="w-full sm:w-auto">
                  {doneCount > 0 ? "继续学习" : "从第一节开始"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <Link to="/hub" className="no-underline">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <LayoutDashboard className="h-4 w-4" />
                学习中心
              </Button>
            </Link>
          </div>

          <div className="mt-6 rounded-xl border border-border bg-bg/50 p-4">
            <p className="text-[10px] font-medium uppercase tracking-wider text-subtle">
              {allDone ? "全部完成" : `下一课 · ${trackLabel(cont.track)}`}
            </p>
            <div className="mt-1 flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-lg font-semibold text-fg">
                  {allDone ? "可以生成结业证明" : cont.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted">
                  {allDone ? "想复习可从下方路径点回任意一课。" : cont.summary}
                </p>
              </div>
              {!allDone ? (
                <span className="shrink-0 font-mono text-xs text-subtle">
                  #{String(contIdx + 1).padStart(2, "0")} · {cont.minutes} 分
                </span>
              ) : null}
            </div>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-[11px] text-muted">
                <span>主修进度</span>
                <span className="font-mono">
                  {doneCount} · {progress}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-fg">学习路径</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {pathCards.map((c) => (
            <button
              key={c.track}
              type="button"
              onClick={() => setTrack(c.track)}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                track === c.track
                  ? "border-primary/50 bg-primary-soft"
                  : "border-border bg-surface hover:border-border-strong",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-fg">{c.label}</p>
                <span className="font-mono text-[11px] text-subtle">
                  {c.done}/{c.total}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">{c.blurb}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div className="h-full rounded-full bg-primary" style={{ width: `${c.pct}%` }} />
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-fg">课程大纲</h2>
          <button
            type="button"
            className="text-xs text-primary hover:underline"
            onClick={() => setTrack("全部")}
          >
            显示全部
          </button>
        </div>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索标题 / 摘要 / slug…"
            className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm"
          />
        </div>
        <ul className="mt-4 space-y-2">
          {filtered.map((lesson, i) => {
            const done = completed.includes(lesson.slug);
            const score = quizScores[lesson.slug];
            return (
              <li key={lesson.slug}>
                <Link
                  to="/lesson/$slug"
                  params={{ slug: lesson.slug }}
                  className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3 no-underline transition-colors hover:border-border-strong"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface-2 font-mono text-[11px] text-muted">
                    {done ? <Check className="h-4 w-4 text-primary" /> : String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-fg">{lesson.title}</p>
                      <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] text-primary">
                        {trackLabel(lesson.track)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted">{lesson.summary}</p>
                  </div>
                  <div className="hidden shrink-0 items-center gap-2 text-xs text-subtle sm:flex">
                    <Clock className="h-3.5 w-3.5" />
                    {lesson.minutes}m
                    {typeof score === "number" ? (
                      <span className="font-mono text-primary">{score}%</span>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
          {filtered.length === 0 ? (
            <li className="rounded-xl border border-border px-4 py-10 text-center text-sm text-muted">
              没有匹配的课程
            </li>
          ) : null}
        </ul>
      </section>

      <section className="mt-10 grid gap-3 sm:grid-cols-3">
        {[
          {
            to: "/playground" as const,
            icon: BookOpen,
            t: "Schema 台",
            d: "草稿 schema，即时看 model",
          },
          {
            to: "/studio" as const,
            icon: LayoutDashboard,
            t: "工坊闯关",
            d: "migrate · seed · CRUD · 事务",
          },
          {
            to: "/cheatsheet" as const,
            icon: Sparkles,
            t: "速查表",
            d: "一页纸 API 与 CLI",
          },
        ].map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="rounded-xl border border-border bg-surface p-4 no-underline transition-colors hover:border-primary/40"
          >
            <c.icon className="h-5 w-5 text-primary" />
            <p className="mt-2 font-medium text-fg">{c.t}</p>
            <p className="mt-0.5 text-xs text-muted">{c.d}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
