import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/CodeBlock";
import {
  QUEST_DEFS,
  loadQuestDone,
  resetQuests,
  saveQuestDone,
  type QuestId,
} from "@/lib/studio-quests";
import { Check, Database, RotateCcw, Server } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/studio")({
  component: StudioPage,
});

type User = { id: number; email: string; name: string };
type Post = { id: number; title: string; published: boolean; authorId: number };

const DEMO_SCHEMA = `model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String
  posts Post[]
}

model Post {
  id        Int     @id @default(autoincrement())
  title     String
  published Boolean @default(false)
  authorId  Int
  author    User    @relation(fields: [authorId], references: [id])
}`;

function StudioPage() {
  const [done, setDone] = useState<QuestId[]>([]);
  const [migrated, setMigrated] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("My first Prisma post");
  const [log, setLog] = useState<string[]>([]);
  const [queryResult, setQueryResult] = useState<string>("");

  useEffect(() => {
    setDone(loadQuestDone());
  }, []);

  function mark(id: QuestId) {
    setDone((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveQuestDone(next);
      return next;
    });
  }

  function pushLog(msg: string) {
    setLog((l) => [msg, ...l].slice(0, 12));
  }

  const progress = Math.round((done.length / QUEST_DEFS.length) * 100);

  const published = useMemo(() => posts.filter((p) => p.published), [posts]);

  return (
    <div className="mx-auto max-w-4xl pb-16">
      <header className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <Server className="h-3.5 w-3.5" />
          Prisma 工坊
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          模拟 Client 闯关
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          在浏览器内存里走通：Schema → migrate → seed → CRUD → 关系查询 → 事务。不连真实数据库，专注 API 心智模型。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="h-2 w-40 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="font-mono text-xs text-muted">
            {done.length}/{QUEST_DEFS.length} · {progress}%
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              resetQuests();
              setDone([]);
              setMigrated(false);
              setUsers([]);
              setPosts([]);
              setQueryResult("");
              setLog([]);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置工坊
          </Button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-6">
          {/* 1 schema */}
          <Panel title="1. Schema" done={done.includes("schema")}>
            <CodeBlock code={DEMO_SCHEMA} title="schema.prisma" lang="prisma" />
            <Button
              size="sm"
              className="mt-3"
              onClick={() => {
                mark("schema");
                pushLog("schema validated ✓");
              }}
            >
              我已理解模型
            </Button>
          </Panel>

          {/* 2 migrate */}
          <Panel title="2. migrate dev --name init" done={done.includes("migrate")}>
            <p className="text-sm text-muted">
              状态：{migrated ? "migration applied" : "pending"}
            </p>
            <Button
              size="sm"
              className="mt-3"
              disabled={migrated}
              onClick={() => {
                setMigrated(true);
                mark("migrate");
                pushLog("migrate: 20260101_init applied");
              }}
            >
              应用迁移
            </Button>
          </Panel>

          {/* 3 seed */}
          <Panel title="3. db seed" done={done.includes("seed")}>
            <Button
              size="sm"
              disabled={!migrated}
              onClick={() => {
                setUsers([{ id: 1, email: "demo@prisma.dev", name: "Demo" }]);
                setPosts([
                  { id: 1, title: "Welcome", published: true, authorId: 1 },
                  { id: 2, title: "Draft", published: false, authorId: 1 },
                ]);
                mark("seed");
                pushLog("seed: User#1 + 2 posts");
              }}
            >
              运行 seed
            </Button>
            {!migrated ? (
              <p className="mt-2 text-xs text-warn">请先完成迁移</p>
            ) : null}
          </Panel>

          {/* 4 create */}
          <Panel title="4. post.create" done={done.includes("create")}>
            <div className="flex flex-wrap gap-2">
              <input
                className="h-9 min-w-[12rem] flex-1 rounded-md border border-border bg-bg px-2 text-sm"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Button
                size="sm"
                disabled={!users.length}
                onClick={() => {
                  const id = Math.max(0, ...posts.map((p) => p.id)) + 1;
                  setPosts((p) => [
                    ...p,
                    { id, title, published: true, authorId: users[0]!.id },
                  ]);
                  mark("create");
                  pushLog(`create Post#${id} "${title}"`);
                }}
              >
                create
              </Button>
            </div>
          </Panel>

          {/* 5 query */}
          <Panel title="5. findMany where published" done={done.includes("query")}>
            <Button
              size="sm"
              disabled={!posts.length}
              onClick={() => {
                const rows = posts.filter((p) => p.published);
                setQueryResult(JSON.stringify(rows, null, 2));
                mark("query");
                pushLog(`findMany → ${rows.length} published`);
              }}
            >
              执行查询
            </Button>
            {queryResult ? (
              <pre className="mt-3 max-h-48 overflow-auto rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
                {queryResult}
              </pre>
            ) : null}
          </Panel>

          {/* 6 relation */}
          <Panel title="6. include author" done={done.includes("relation")}>
            <Button
              size="sm"
              disabled={!posts.length}
              onClick={() => {
                const rows = posts.map((p) => ({
                  ...p,
                  author: users.find((u) => u.id === p.authorId) ?? null,
                }));
                setQueryResult(JSON.stringify(rows, null, 2));
                mark("relation");
                pushLog("include: { author: true }");
              }}
            >
              include author
            </Button>
          </Panel>

          {/* 7 tx */}
          <Panel title="7. $transaction" done={done.includes("tx")}>
            <Button
              size="sm"
              disabled={!users.length}
              onClick={() => {
                const id = Math.max(0, ...posts.map((p) => p.id)) + 1;
                setPosts((p) => [
                  ...p,
                  { id, title: "Tx post A", published: true, authorId: 1 },
                  { id: id + 1, title: "Tx post B", published: true, authorId: 1 },
                ]);
                mark("tx");
                pushLog("$transaction committed: 2 creates");
              }}
            >
              提交事务（2 次 create）
            </Button>
          </Panel>

          <section className="rounded-xl border border-border bg-surface p-4">
            <h2 className="mb-2 flex items-center gap-2 font-display text-sm font-semibold">
              <Database className="h-4 w-4 text-primary" />
              内存库快照
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <pre className="max-h-40 overflow-auto rounded-lg bg-code-bg p-2 font-mono text-[10px] text-code-fg">
                {JSON.stringify({ users, postsCount: posts.length, published: published.length }, null, 2)}
              </pre>
              <ul className="max-h-40 space-y-1 overflow-auto font-mono text-[11px] text-muted">
                {log.map((l, i) => (
                  <li key={`${l}-${i}`}>{l}</li>
                ))}
                {!log.length ? <li className="text-subtle">// 操作日志</li> : null}
              </ul>
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-surface p-3 lg:sticky lg:top-20">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">任务列表</p>
          <ul className="mt-2 space-y-2">
            {QUEST_DEFS.map((q) => {
              const ok = done.includes(q.id);
              return (
                <li
                  key={q.id}
                  className={cn(
                    "rounded-lg border px-2.5 py-2 text-sm",
                    ok ? "border-primary/40 bg-primary-soft" : "border-border",
                  )}
                >
                  <div className="flex items-start gap-1.5 font-medium">
                    {ok ? (
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    ) : (
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-subtle" />
                    )}
                    {q.title}
                  </div>
                  <p className="mt-0.5 pl-5 text-[11px] text-muted">{q.hint}</p>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function Panel({
  title,
  done,
  children,
}: {
  title: string;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-soft">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">{title}</h2>
        {done ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] text-primary">
            <Check className="h-3 w-3" />
            完成
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}
