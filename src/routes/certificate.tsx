import { createFileRoute, Link } from "@tanstack/react-router";
import { getLessonsByTrack } from "@/data/lessons";
import { orderedTracks, trackLabel } from "@/lib/nav";
import { useProgress, isCertificateReady, coreProgress } from "@/store/progress";
import { Button } from "@/components/ui/button";
import { Award, Lock } from "lucide-react";

export const Route = createFileRoute("/certificate")({
  component: CertificatePage,
});

function CertificatePage() {
  const completed = useProgress((s) => s.completed);
  const mastered = useProgress((s) => s.mastered);
  const quizScores = useProgress((s) => s.quizScores);
  const streak = useProgress((s) => s.streak);
  const unlocked = isCertificateReady(mastered, completed);
  const core = coreProgress(completed, mastered);
  const avg =
    Object.keys(quizScores).length === 0
      ? 0
      : Math.round(
          Object.values(quizScores).reduce((a, b) => a + b, 0) /
            Object.keys(quizScores).length,
        );

  return (
    <div className="mx-auto max-w-lg pb-16">
      <header className="mb-6 text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          掌握度结业
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-fg">结业证明</h1>
        <p className="mt-1 text-sm text-muted">
          主修课测验 ≥80% 掌握后解锁（官方对齐卡片不计入硬门槛）
        </p>
      </header>

      <section className="mb-4 rounded-xl border border-border bg-surface p-4">
        <h2 className="text-sm font-medium text-fg">主修 / 各路径</h2>
        <ul className="mt-3 space-y-2">
          {orderedTracks().map((t) => {
            const list = getLessonsByTrack(t);
            const done = list.filter((l) => completed.includes(l.slug)).length;
            const mast = list.filter((l) => mastered.includes(l.slug)).length;
            const pct = list.length ? Math.round((mast / list.length) * 100) : 0;
            return (
              <li key={t}>
                <div className="flex justify-between text-xs">
                  <span className="text-muted">
                    {trackLabel(t)}
                    {t === "官方对齐" ? " · 可选" : ""}
                  </span>
                  <span className="font-mono text-subtle">
                    掌握 {mast}/{list.length} · 完成 {done}
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-3">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {!unlocked ? (
        <section className="rounded-xl border border-border bg-surface p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-4 text-sm text-muted">
            主修掌握 {core.mastered}/{core.total}（测验≥80%）· 完成 {core.completed}/
            {core.total}
          </p>
          <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-surface-3">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${core.pctMastered}%` }}
            />
          </div>
          <Link to="/" className="mt-6 inline-block no-underline">
            <Button>回大纲继续学</Button>
          </Link>
        </section>
      ) : (
        <section className="relative overflow-hidden rounded-2xl border border-primary/40 bg-surface p-8 text-center shadow-soft">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(400px 160px at 50% 0%, color-mix(in oklab, var(--color-primary) 25%, transparent), transparent 70%)",
            }}
          />
          <Award className="relative mx-auto h-12 w-12 text-primary" />
          <p className="relative mt-4 text-xs uppercase tracking-[0.2em] text-primary">
            Certificate of Completion
          </p>
          <h2 className="relative mt-2 font-display text-2xl font-semibold text-fg">
            Prisma ORM 实战学习
          </h2>
          <p className="relative mt-3 text-sm text-muted">
            已完成主修路径测验掌握要求
          </p>
          <dl className="relative mx-auto mt-6 grid max-w-xs grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-bg/60 p-3">
              <dt className="text-[10px] text-subtle">掌握课</dt>
              <dd className="font-mono text-lg text-primary">
                {core.mastered}/{core.total}
              </dd>
            </div>
            <div className="rounded-lg bg-bg/60 p-3">
              <dt className="text-[10px] text-subtle">测验均分</dt>
              <dd className="font-mono text-lg text-primary">{avg}%</dd>
            </div>
            <div className="rounded-lg bg-bg/60 p-3">
              <dt className="text-[10px] text-subtle">连续打卡</dt>
              <dd className="font-mono text-lg text-primary">{streak} 天</dd>
            </div>
            <div className="rounded-lg bg-bg/60 p-3">
              <dt className="text-[10px] text-subtle">完成率</dt>
              <dd className="font-mono text-lg text-primary">{core.pctComplete}%</dd>
            </div>
          </dl>
          <p className="relative mt-6 text-[11px] text-subtle">
            本证明保存在本机浏览器，用于自我激励 · learning-orm-prisma
          </p>
        </section>
      )}
    </div>
  );
}
