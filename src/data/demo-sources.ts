import type { DemoKind } from "./lessons";

/** 展示用对照源码（与 InteractiveDemo 同步） */
export const DEMO_SOURCES: Record<DemoKind, { title: string; lang: string; code: string }> = {
  schema: {
    title: "schema.prisma",
    lang: "prisma",
    code: `model User {
  id    Int     @id @default(autoincrement())
  email String  @unique
  name  String?
  posts Post[]
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  published Boolean  @default(false)
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
}`,
  },
  crud: {
    title: "crud.ts",
    lang: "ts",
    code: `const user = await prisma.user.create({
  data: { email: "ada@prisma.dev", name: "Ada" },
});
const all = await prisma.user.findMany();
await prisma.user.update({
  where: { id: user.id },
  data: { name: "Ada Lovelace" },
});
await prisma.user.delete({ where: { id: user.id } });`,
  },
  where: {
    title: "where.ts",
    lang: "ts",
    code: `await prisma.post.findMany({
  where: {
    published: true,
    OR: [
      { title: { contains: "prisma" } },
      { author: { email: { endsWith: "@acme.com" } } },
    ],
  },
});`,
  },
  "include-select": {
    title: "select-include.ts",
    lang: "ts",
    code: `// select：白名单
await prisma.user.findMany({
  select: { id: true, email: true, posts: { select: { title: true } } },
});
// include：全标量 + 关系
await prisma.user.findMany({ include: { posts: true } });`,
  },
  relations: {
    title: "relations.prisma",
    lang: "prisma",
    code: `// 1-1 Profile · 1-n Post · m-n Tag
model User {
  id      Int      @id @default(autoincrement())
  profile Profile?
  posts   Post[]
}`,
  },
  pagination: {
    title: "pagination.ts",
    lang: "ts",
    code: `await prisma.post.findMany({
  skip: 10,
  take: 10,
  orderBy: { id: "asc" },
});
// cursor
await prisma.post.findMany({
  take: 10,
  skip: 1,
  cursor: { id: lastId },
  orderBy: { id: "asc" },
});`,
  },
  "nested-write": {
    title: "nested.ts",
    lang: "ts",
    code: `await prisma.user.create({
  data: {
    email: "linus@example.com",
    posts: { create: [{ title: "Hello" }, { title: "World" }] },
  },
  include: { posts: true },
});`,
  },
  transaction: {
    title: "tx.ts",
    lang: "ts",
    code: `await prisma.$transaction(async (tx) => {
  await tx.account.update({
    where: { id: from },
    data: { balance: { decrement: amount } },
  });
  await tx.account.update({
    where: { id: to },
    data: { balance: { increment: amount } },
  });
});`,
  },
  migration: {
    title: "migrate.sh",
    lang: "bash",
    code: `npx prisma migrate dev --name add_posts
npx prisma migrate deploy
npx prisma migrate status`,
  },
  seed: {
    title: "seed.ts",
    lang: "ts",
    code: `await prisma.user.upsert({
  where: { email: "demo@prisma.dev" },
  update: {},
  create: { email: "demo@prisma.dev", name: "Demo" },
});`,
  },
  upsert: {
    title: "upsert.ts",
    lang: "ts",
    code: `await prisma.user.upsert({
  where: { email },
  create: { email, name },
  update: { name },
});`,
  },
  aggregate: {
    title: "aggregate.ts",
    lang: "ts",
    code: `await prisma.post.aggregate({
  _avg: { views: true },
  _count: true,
  where: { published: true },
});`,
  },
  "soft-delete": {
    title: "soft-delete.ts",
    lang: "ts",
    code: `await prisma.post.update({
  where: { id },
  data: { deletedAt: new Date() },
});
await prisma.post.findMany({ where: { deletedAt: null } });`,
  },
  client: {
    title: "singleton.ts",
    lang: "ts",
    code: `const globalForPrisma = globalThis as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;`,
  },
  raw: {
    title: "raw.ts",
    lang: "ts",
    code: `const rows = await prisma.$queryRaw\`
  SELECT id, title FROM posts WHERE views > \${min}
\`;`,
  },
  middleware: {
    title: "extension.ts",
    lang: "ts",
    code: `const prisma = new PrismaClient().$extends({
  query: {
    $allModels: {
      async $allOperations({ operation, model, args, query }) {
        const before = Date.now();
        const result = await query(args);
        console.log(model, operation, Date.now() - before, "ms");
        return result;
      },
    },
  },
});`,
  },
};

export function getDemoSource(kind: DemoKind) {
  return DEMO_SOURCES[kind];
}
