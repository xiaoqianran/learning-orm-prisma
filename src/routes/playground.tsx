import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Code2, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/CodeBlock";

type PresetId = "blog" | "saas" | "shop";

const PRESETS: { id: PresetId; title: string; summary: string; schema: string }[] = [
  {
    id: "blog",
    title: "博客",
    summary: "User · Post · Tag",
    schema: `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id    Int     @id @default(autoincrement())
  email String  @unique
  name  String?
  posts Post[]
}

model Post {
  id        Int       @id @default(autoincrement())
  title     String
  published Boolean   @default(false)
  authorId  Int
  author    User      @relation(fields: [authorId], references: [id])
  tags      PostTag[]
}

model Tag {
  id    Int       @id @default(autoincrement())
  name  String    @unique
  posts PostTag[]
}

model PostTag {
  postId Int
  tagId  Int
  post   Post @relation(fields: [postId], references: [id])
  tag    Tag  @relation(fields: [tagId], references: [id])

  @@id([postId, tagId])
}`,
  },
  {
    id: "saas",
    title: "SaaS 租户",
    summary: "Org · Member · Project",
    schema: `model Organization {
  id        String   @id @default(cuid())
  name      String
  members   Member[]
  projects  Project[]
}

model User {
  id      String   @id @default(cuid())
  email   String   @unique
  members Member[]
}

model Member {
  id     String @id @default(cuid())
  role   String @default("MEMBER")
  orgId  String
  userId String
  org    Organization @relation(fields: [orgId], references: [id])
  user   User         @relation(fields: [userId], references: [id])

  @@unique([orgId, userId])
}

model Project {
  id    String @id @default(cuid())
  name  String
  orgId String
  org   Organization @relation(fields: [orgId], references: [id])
}`,
  },
  {
    id: "shop",
    title: "订单",
    summary: "Customer · Order · Item",
    schema: `model Customer {
  id     Int     @id @default(autoincrement())
  email  String  @unique
  orders Order[]
}

model Order {
  id         Int         @id @default(autoincrement())
  status     String      @default("PENDING")
  customerId Int
  customer   Customer    @relation(fields: [customerId], references: [id])
  items      OrderItem[]
}

model Product {
  id    Int         @id @default(autoincrement())
  name  String
  price Decimal     @db.Decimal(10, 2)
  items OrderItem[]
}

model OrderItem {
  id        Int     @id @default(autoincrement())
  qty       Int
  orderId   Int
  productId Int
  order     Order   @relation(fields: [orderId], references: [id])
  product   Product @relation(fields: [productId], references: [id])
}`,
  },
];

function parseModels(schema: string) {
  const models: { name: string; fields: string[] }[] = [];
  const re = /model\s+(\w+)\s*\{([^}]+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(schema))) {
    const name = m[1]!;
    const body = m[2]!;
    const fields = body
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("//") && !l.startsWith("@@"));
    models.push({ name, fields });
  }
  return models;
}

export const Route = createFileRoute("/playground")({
  component: PlaygroundPage,
});

function PlaygroundPage() {
  const [activeId, setActiveId] = useState<PresetId>("blog");
  const preset = PRESETS.find((p) => p.id === activeId) ?? PRESETS[0]!;
  const [schema, setSchema] = useState<string>(preset.schema);
  const models = useMemo(() => parseModels(schema), [schema]);

  function loadPreset(id: PresetId) {
    const p = PRESETS.find((x) => x.id === id)!;
    setActiveId(id);
    setSchema(p.schema);
  }

  return (
    <div className="mx-auto max-w-5xl pb-16">
      <header className="mb-5">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <Code2 className="h-3.5 w-3.5" />
          Schema 实验台
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          写 schema · 看模型
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          在浏览器里草稿 Prisma Schema，右侧即时解析 model 与字段（教学模拟，不连接真实数据库）。
        </p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => loadPreset(p.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150",
              activeId === p.id
                ? "bg-primary text-primary-fg"
                : "bg-surface-3 text-muted hover:text-fg",
            )}
          >
            {p.title}
          </button>
        ))}
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setSchema(preset.schema);
          }}
        >
          重置当前模板
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">schema.prisma</label>
          <textarea
            value={schema}
            onChange={(e) => setSchema(e.target.value)}
            spellCheck={false}
            className="h-[28rem] w-full resize-y rounded-xl border border-border bg-code-bg p-4 font-mono text-[12px] leading-relaxed text-code-fg"
          />
        </div>
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted">解析结果 · {models.length} models</p>
          {models.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted">
              未解析到 model。试着写{" "}
              <code className="font-mono text-primary">model User {"{ ... }"}</code>
            </div>
          ) : (
            models.map((m) => (
              <div key={m.name} className="rounded-xl border border-border bg-surface p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                  <Database className="h-4 w-4" />
                  {m.name}
                </div>
                <ul className="space-y-1">
                  {m.fields.map((f) => (
                    <li
                      key={f}
                      className="rounded-sm bg-surface-2 px-2 py-1 font-mono text-[11px] text-muted"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
          <CodeBlock
            title="提示 · 下一步"
            lang="bash"
            code={`# 本地真实环境\nnpx prisma format\nnpx prisma validate\nnpx prisma migrate dev --name init`}
          />
        </div>
      </div>
    </div>
  );
}
