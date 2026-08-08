import { createFileRoute } from "@tanstack/react-router";
import { CodeBlock } from "@/components/CodeBlock";
import { BookMarked } from "lucide-react";

export const Route = createFileRoute("/cheatsheet")({
  component: CheatsheetPage,
});

const SECTIONS: { title: string; lang: string; code: string }[] = [
  {
    title: "Schema 骨架",
    lang: "prisma",
    code: `generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql" url = env("DATABASE_URL") }
model User {
  id    Int    @id @default(autoincrement())
  email String @unique
}`,
  },
  {
    title: "CRUD",
    lang: "ts",
    code: `prisma.user.create({ data: { email } })
prisma.user.findUnique({ where: { email } })
prisma.user.findMany({ where, orderBy, take, skip })
prisma.user.update({ where: { id }, data })
prisma.user.delete({ where: { id } })
prisma.user.upsert({ where, create, update })`,
  },
  {
    title: "过滤",
    lang: "ts",
    code: `where: {
  email: { contains: "@", mode: "insensitive" },
  OR: [{ role: "ADMIN" }, { active: true }],
  posts: { some: { published: true } },
}`,
  },
  {
    title: "select / include",
    lang: "ts",
    code: `select: { id: true, email: true }
include: { posts: { take: 5, orderBy: { id: "desc" } } }`,
  },
  {
    title: "关系",
    lang: "prisma",
    code: `// 1-n：多端持 FK
author   User @relation(fields: [authorId], references: [id], onDelete: Cascade)
// m-n 显式中间表 + @@id([a,b])`,
  },
  {
    title: "事务",
    lang: "ts",
    code: `await prisma.$transaction([op1, op2])
await prisma.$transaction(async (tx) => {
  await tx.user.update(...)
})`,
  },
  {
    title: "CLI",
    lang: "bash",
    code: `npx prisma init
npx prisma migrate dev --name x
npx prisma migrate deploy
npx prisma db push | db pull | db seed
npx prisma generate | format | validate | studio`,
  },
  {
    title: "错误码",
    lang: "text",
    code: `P2002  唯一约束冲突
P2003  外键约束
P2025  记录不存在
P2034  事务冲突 / 写冲突`,
  },
  {
    title: "单例 Client",
    lang: "ts",
    code: `const g = globalThis as { prisma?: PrismaClient }
export const prisma = g.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== "production") g.prisma = prisma`,
  },
];

function CheatsheetPage() {
  return (
    <div className="mx-auto max-w-3xl pb-16">
      <header className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-primary">
          <BookMarked className="h-3.5 w-3.5" />
          速查表
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Prisma 一页纸
        </h1>
        <p className="mt-2 text-sm text-muted">写业务时扫一眼：Schema · Client · Migrate · 错误码。</p>
      </header>
      <div className="space-y-5">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="mb-2 font-display text-base font-semibold">{s.title}</h2>
            <CodeBlock code={s.code} lang={s.lang} />
          </section>
        ))}
      </div>
    </div>
  );
}
