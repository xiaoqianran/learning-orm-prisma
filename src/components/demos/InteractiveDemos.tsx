import { useMemo, useState } from "react";
import type { DemoKind } from "@/data/lessons";
import { getDemoSource } from "@/data/demo-sources";
import { CodeBlock } from "@/components/CodeBlock";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Database, Play } from "lucide-react";
import { cn } from "@/lib/utils";

type User = { id: number; email: string; name: string };
type Post = {
  id: number;
  title: string;
  published: boolean;
  authorId: number;
  views: number;
  deletedAt: string | null;
};

function useMiniDb() {
  const [users, setUsers] = useState<User[]>([
    { id: 1, email: "ada@prisma.dev", name: "Ada" },
    { id: 2, email: "linus@acme.com", name: "Linus" },
  ]);
  const [posts, setPosts] = useState<Post[]>([
    { id: 1, title: "Hello Prisma", published: true, authorId: 1, views: 120, deletedAt: null },
    { id: 2, title: "Draft notes", published: false, authorId: 1, views: 3, deletedAt: null },
    { id: 3, title: "Kernel tips", published: true, authorId: 2, views: 88, deletedAt: null },
    { id: 4, title: "ORM vs SQL", published: true, authorId: 2, views: 240, deletedAt: null },
    { id: 5, title: "Hidden", published: true, authorId: 1, views: 1, deletedAt: "2026-01-01" },
  ]);
  const [log, setLog] = useState<string[]>([]);
  const push = (msg: string) => setLog((l) => [msg, ...l].slice(0, 8));
  return { users, setUsers, posts, setPosts, log, push };
}

function DemoChrome({
  kind,
  title,
  hint,
  children,
}: {
  kind: DemoKind;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const [showCode, setShowCode] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const source = getDemoSource(kind);

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-primary">
            交互 Demo · 模拟 Prisma
          </p>
          <h3 className="mt-0.5 font-display text-base font-semibold text-fg">{title}</h3>
          {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
        </div>
        <div className="flex gap-1">
          <Button type="button" size="sm" variant="ghost" onClick={() => setShowCode((v) => !v)}>
            {showCode ? "隐藏源码" : "对照源码"}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      {!collapsed ? (
        <div className="space-y-3 p-4">
          {showCode && source ? (
            <CodeBlock code={source.code} title={source.title} lang={source.lang} />
          ) : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}

function SchemaDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[
        {
          table: "User",
          cols: ["id Int PK", "email String UNIQUE", "name String?"],
        },
        {
          table: "Post",
          cols: ["id Int PK", "title String", "published Boolean", "authorId → User.id"],
        },
      ].map((t) => (
        <div key={t.table} className="rounded-lg border border-border bg-bg/60 p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
            <Database className="h-4 w-4" />
            {t.table}
          </div>
          <ul className="space-y-1 font-mono text-xs text-muted">
            {t.cols.map((c) => (
              <li key={c} className="rounded-sm bg-surface-2 px-2 py-1">
                {c}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="sm:col-span-2 text-xs text-muted">
        Schema 是合同：改 model → migrate 生成 SQL → Client 类型同步更新。
      </p>
    </div>
  );
}

function CrudDemo() {
  const { users, setUsers, log, push } = useMiniDb();
  const [email, setEmail] = useState("grace@prisma.dev");
  const [name, setName] = useState("Grace");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input
          className="h-9 rounded-md border border-border bg-bg px-2 text-sm"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email"
        />
        <input
          className="h-9 rounded-md border border-border bg-bg px-2 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="name"
        />
        <Button
          size="sm"
          onClick={() => {
            if (!email.trim()) return;
            if (users.some((u) => u.email === email)) {
              push("P2002 Unique constraint failed on email");
              return;
            }
            const id = Math.max(0, ...users.map((u) => u.id)) + 1;
            setUsers((u) => [...u, { id, email, name }]);
            push(`create → User#${id}`);
          }}
        >
          create
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-2 text-muted">
            <tr>
              <th className="px-2 py-1.5">id</th>
              <th className="px-2 py-1.5">email</th>
              <th className="px-2 py-1.5">name</th>
              <th className="px-2 py-1.5" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-2 py-1.5 font-mono">{u.id}</td>
                <td className="px-2 py-1.5">{u.email}</td>
                <td className="px-2 py-1.5">{u.name}</td>
                <td className="px-2 py-1.5">
                  <button
                    type="button"
                    className="text-danger hover:underline"
                    onClick={() => {
                      setUsers((list) => list.filter((x) => x.id !== u.id));
                      push(`delete → User#${u.id}`);
                    }}
                  >
                    delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Log lines={log} />
    </div>
  );
}

function WhereDemo() {
  const { posts, users } = useMiniDb();
  const [publishedOnly, setPublishedOnly] = useState(true);
  const [q, setQ] = useState("prisma");
  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (p.deletedAt) return false;
      if (publishedOnly && !p.published) return false;
      const author = users.find((u) => u.id === p.authorId);
      const hit =
        !q.trim() ||
        p.title.toLowerCase().includes(q.toLowerCase()) ||
        (author?.email.toLowerCase().includes(q.toLowerCase()) ?? false);
      return hit;
    });
  }, [posts, users, publishedOnly, q]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={publishedOnly}
            onChange={(e) => setPublishedOnly(e.target.checked)}
          />
          published: true
        </label>
        <input
          className="h-9 min-w-[12rem] flex-1 rounded-md border border-border bg-bg px-2 text-sm"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="title contains / author email"
        />
      </div>
      <pre className="overflow-x-auto rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {`where: {\n  published: ${publishedOnly},\n  OR: [{ title: { contains: "${q}" } }, { author: { email: { contains: "${q}" } } }]\n}\n// → ${filtered.length} rows`}
      </pre>
      <ul className="space-y-1 text-sm">
        {filtered.map((p) => (
          <li key={p.id} className="rounded-md border border-border bg-bg/50 px-3 py-2">
            <span className="font-medium">{p.title}</span>
            <span className="ml-2 font-mono text-xs text-muted">
              views={p.views} authorId={p.authorId}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function IncludeSelectDemo() {
  const { users, posts } = useMiniDb();
  const [mode, setMode] = useState<"select" | "include">("select");
  const data = users.map((u) => {
    const up = posts.filter((p) => p.authorId === u.id && !p.deletedAt);
    if (mode === "select") {
      return { id: u.id, email: u.email, posts: up.map((p) => ({ title: p.title })) };
    }
    return { ...u, posts: up };
  });
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button size="sm" variant={mode === "select" ? "default" : "secondary"} onClick={() => setMode("select")}>
          select
        </Button>
        <Button size="sm" variant={mode === "include" ? "default" : "secondary"} onClick={() => setMode("include")}>
          include
        </Button>
      </div>
      <pre className="max-h-64 overflow-auto rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

function RelationsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 py-2 text-sm">
      <Node label="User" sub="1" />
      <span className="text-muted">1 — 1</span>
      <Node label="Profile" sub="bio" />
      <span className="w-full" />
      <Node label="User" sub="1" />
      <span className="text-muted">1 — n</span>
      <Node label="Post[]" sub="authorId" />
      <span className="w-full" />
      <Node label="Post" sub="n" />
      <span className="text-muted">n — n</span>
      <Node label="PostTag" sub="join" />
      <span className="text-muted">—</span>
      <Node label="Tag" sub="n" />
    </div>
  );
}

function Node({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="rounded-lg border border-primary/30 bg-primary-soft px-3 py-2 text-center">
      <div className="font-semibold text-primary">{label}</div>
      <div className="font-mono text-[10px] text-muted">{sub}</div>
    </div>
  );
}

function PaginationDemo() {
  const { posts } = useMiniDb();
  const live = posts.filter((p) => !p.deletedAt);
  const [page, setPage] = useState(0);
  const take = 2;
  const slice = live.slice(page * take, page * take + take);
  const pages = Math.ceil(live.length / take);
  return (
    <div className="space-y-3">
      <pre className="rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {`skip: ${page * take}, take: ${take}, orderBy: { id: "asc" }`}
      </pre>
      <ul className="space-y-1 text-sm">
        {slice.map((p) => (
          <li key={p.id} className="rounded-md border border-border px-3 py-2">
            #{p.id} {p.title}
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
          上一页
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={page >= pages - 1}
          onClick={() => setPage((p) => p + 1)}
        >
          下一页
        </Button>
        <span className="self-center font-mono text-xs text-muted">
          page {page + 1}/{pages}
        </span>
      </div>
    </div>
  );
}

function NestedWriteDemo() {
  const [result, setResult] = useState<string>("// 点运行看嵌套 create 结果");
  return (
    <div className="space-y-3">
      <Button
        size="sm"
        onClick={() => {
          setResult(
            JSON.stringify(
              {
                id: 9,
                email: "linus@example.com",
                posts: [
                  { id: 20, title: "Hello" },
                  { id: 21, title: "World" },
                ],
              },
              null,
              2,
            ),
          );
        }}
      >
        <Play className="h-3.5 w-3.5" />
        运行 nested create
      </Button>
      <pre className="overflow-auto rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {result}
      </pre>
    </div>
  );
}

function TransactionDemo() {
  const [a, setA] = useState(100);
  const [b, setB] = useState(50);
  const [msg, setMsg] = useState("");
  function transfer(amount: number, fail: boolean) {
    const from = a;
    const to = b;
    if (from < amount) {
      setMsg("回滚：余额不足（事务未提交）");
      return;
    }
    if (fail) {
      setMsg("回滚：模拟第 2 步失败，余额不变");
      return;
    }
    setA(from - amount);
    setB(to + amount);
    setMsg(`提交：A -${amount} → B，成功`);
  }
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg border border-border p-3">
          <div className="text-xs text-muted">Account A</div>
          <div className="font-mono text-2xl text-primary">{a}</div>
        </div>
        <div className="rounded-lg border border-border p-3">
          <div className="text-xs text-muted">Account B</div>
          <div className="font-mono text-2xl text-primary">{b}</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => transfer(30, false)}>
          转 30（成功）
        </Button>
        <Button size="sm" variant="secondary" onClick={() => transfer(30, true)}>
          转 30（第 2 步失败）
        </Button>
        <Button size="sm" variant="secondary" onClick={() => transfer(999, false)}>
          转 999（不足）
        </Button>
      </div>
      {msg ? <p className="text-sm text-muted">{msg}</p> : null}
    </div>
  );
}

function MigrationDemo() {
  const steps = [
    { name: "20240101_init", sql: "CREATE TABLE User..." },
    { name: "20240201_add_posts", sql: "CREATE TABLE Post..." },
    { name: "20240301_add_profile", sql: "CREATE TABLE Profile..." },
  ];
  const [applied, setApplied] = useState(1);
  return (
    <div className="space-y-2">
      {steps.map((s, i) => (
        <div
          key={s.name}
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            i < applied ? "border-primary/40 bg-primary-soft" : "border-border bg-bg/40",
          )}
        >
          <div className="font-mono text-xs text-muted">{s.name}</div>
          <div>{s.sql}</div>
          <div className="text-[11px] text-muted">{i < applied ? "applied" : "pending"}</div>
        </div>
      ))}
      <Button size="sm" disabled={applied >= steps.length} onClick={() => setApplied((n) => n + 1)}>
        migrate deploy（应用下一个）
      </Button>
    </div>
  );
}

function SeedDemo() {
  const [rows, setRows] = useState<User[]>([]);
  return (
    <div className="space-y-3">
      <Button
        size="sm"
        onClick={() =>
          setRows([
            { id: 1, email: "demo@prisma.dev", name: "Demo" },
            { id: 2, email: "admin@prisma.dev", name: "Admin" },
          ])
        }
      >
        prisma db seed
      </Button>
      <pre className="rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {rows.length ? JSON.stringify(rows, null, 2) : "// 空库，点击 seed"}
      </pre>
    </div>
  );
}

function UpsertDemo() {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("Ada");
  return (
    <div className="space-y-3">
      <input
        className="h-9 rounded-md border border-border bg-bg px-2 text-sm"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Button
        size="sm"
        onClick={() => {
          setUser((u) =>
            u
              ? { ...u, name }
              : { id: 1, email: "ada@prisma.dev", name },
          );
        }}
      >
        upsert by email
      </Button>
      <pre className="rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {user ? JSON.stringify(user, null, 2) : "null"}
      </pre>
      <p className="text-xs text-muted">多次点击：第一次 create，之后 update 同一行。</p>
    </div>
  );
}

function AggregateDemo() {
  const { posts } = useMiniDb();
  const live = posts.filter((p) => p.published && !p.deletedAt);
  const avg = live.reduce((s, p) => s + p.views, 0) / (live.length || 1);
  const max = Math.max(...live.map((p) => p.views));
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <Stat label="_count" value={String(live.length)} />
      <Stat label="_avg.views" value={avg.toFixed(1)} />
      <Stat label="_max.views" value={String(max)} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="font-mono text-[10px] text-muted">{label}</div>
      <div className="font-display text-xl font-semibold text-primary">{value}</div>
    </div>
  );
}

function SoftDeleteDemo() {
  const { posts, setPosts, log, push } = useMiniDb();
  const visible = posts.filter((p) => !p.deletedAt);
  return (
    <div className="space-y-3">
      <ul className="space-y-1 text-sm">
        {visible.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <span>{p.title}</span>
            <button
              type="button"
              className="text-xs text-warn hover:underline"
              onClick={() => {
                setPosts((list) =>
                  list.map((x) =>
                    x.id === p.id ? { ...x, deletedAt: new Date().toISOString() } : x,
                  ),
                );
                push(`update deletedAt → Post#${p.id}`);
              }}
            >
              soft delete
            </button>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">findMany 默认 where: {"{ deletedAt: null }"} · 库中仍保留行</p>
      <Log lines={log} />
    </div>
  );
}

function ClientDemo() {
  const [instances, setInstances] = useState(1);
  return (
    <div className="space-y-3 text-sm">
      <p>
        当前模拟连接占用：{" "}
        <span className="font-mono text-primary">{instances}</span> / 10
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setInstances((n) => Math.min(10, n + 1))}>
          错误：又 new 了一次
        </Button>
        <Button size="sm" onClick={() => setInstances(1)}>
          单例：复用 globalThis
        </Button>
      </div>
      {instances >= 8 ? (
        <p className="text-danger text-xs">警告：接近连接上限（热重载经典坑）</p>
      ) : null}
    </div>
  );
}

function RawDemo() {
  const [mode, setMode] = useState<"safe" | "unsafe">("safe");
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button size="sm" variant={mode === "safe" ? "default" : "secondary"} onClick={() => setMode("safe")}>
          参数化
        </Button>
        <Button size="sm" variant={mode === "unsafe" ? "default" : "secondary"} onClick={() => setMode("unsafe")}>
          危险拼接
        </Button>
      </div>
      <pre className="rounded-lg bg-code-bg p-3 font-mono text-[11px] text-code-fg">
        {mode === "safe"
          ? `await prisma.$queryRaw\`SELECT * FROM posts WHERE views > \${min}\``
          : `// 危险\nawait prisma.$queryRawUnsafe("SELECT * FROM posts WHERE title = '" + input + "'")`}
      </pre>
      <p className="text-xs text-muted">
        {mode === "safe" ? "标签模板会参数绑定，防注入。" : "用户输入可闭合引号注入 SQL。"}
      </p>
    </div>
  );
}

function MiddlewareDemo() {
  const [logs, setLogs] = useState<string[]>([]);
  return (
    <div className="space-y-3">
      <Button
        size="sm"
        onClick={() => {
          const ms = 4 + Math.floor(Math.random() * 20);
          setLogs((l) => [`Post.findMany ${ms}ms`, ...l].slice(0, 6));
        }}
      >
        触发 findMany（经 extension）
      </Button>
      <Log lines={logs} />
    </div>
  );
}

function Log({ lines }: { lines: string[] }) {
  if (!lines.length) return null;
  return (
    <ul className="space-y-1 rounded-lg border border-border bg-bg/50 p-2 font-mono text-[11px] text-muted">
      {lines.map((l, i) => (
        <li key={`${l}-${i}`}>{l}</li>
      ))}
    </ul>
  );
}

function renderBody(kind: DemoKind) {
  switch (kind) {
    case "schema":
      return <SchemaDemo />;
    case "crud":
      return <CrudDemo />;
    case "where":
      return <WhereDemo />;
    case "include-select":
      return <IncludeSelectDemo />;
    case "relations":
      return <RelationsDemo />;
    case "pagination":
      return <PaginationDemo />;
    case "nested-write":
      return <NestedWriteDemo />;
    case "transaction":
      return <TransactionDemo />;
    case "migration":
      return <MigrationDemo />;
    case "seed":
      return <SeedDemo />;
    case "upsert":
      return <UpsertDemo />;
    case "aggregate":
      return <AggregateDemo />;
    case "soft-delete":
      return <SoftDeleteDemo />;
    case "client":
      return <ClientDemo />;
    case "raw":
      return <RawDemo />;
    case "middleware":
      return <MiddlewareDemo />;
    default:
      return null;
  }
}

export function InteractiveDemo({
  kind,
  title,
  hint,
}: {
  kind: DemoKind;
  title: string;
  hint?: string;
}) {
  return (
    <DemoChrome kind={kind} title={title} hint={hint}>
      {renderBody(kind)}
    </DemoChrome>
  );
}
