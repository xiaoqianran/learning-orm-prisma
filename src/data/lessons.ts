export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
};

export type DemoKind =
  | "schema"
  | "crud"
  | "where"
  | "include-select"
  | "relations"
  | "pagination"
  | "nested-write"
  | "transaction"
  | "migration"
  | "seed"
  | "upsert"
  | "aggregate"
  | "soft-delete"
  | "client"
  | "raw"
  | "middleware";

export type LessonBlock =
  | { type: "text"; title?: string; body: string }
  | { type: "code"; title?: string; lang?: string; code: string }
  | { type: "tip"; body: string }
  | { type: "demo"; kind: DemoKind; title: string; hint?: string }
  | { type: "quiz"; questions: QuizQuestion[] };

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  level: "入门" | "进阶" | "实战";
  track: "基础" | "模型关系" | "查询精进" | "迁移与运维" | "工程化" | "进阶模式" | "官方对齐";
  format?: "course" | "reference";
  minutes: number;
  /** 官网路径（相对 prisma.io/docs），如 /orm/prisma-schema */
  official?: string;
  blocks: LessonBlock[];
};

export const LESSONS: Lesson[] = [
  {
    slug: "intro",
    title: "Prisma 是什么",
    summary: "下一代 Node/TS ORM：Schema · Client · Migrate。",
    level: "入门",
    track: "基础",
    minutes: 8,
    official: "/orm/overview/introduction",
    blocks: [
      {
        type: "text",
        title: "为什么用 Prisma",
        body: "Prisma 是面向 TypeScript/Node 的现代 ORM。你用声明式 schema 描述数据模型，CLI 生成类型安全的 Prisma Client，迁移由 Migrate 管理。相对手写 SQL 或传统 Active Record，Prisma 强调：类型安全、可读查询、可预测的迁移。\n\n核心三件套：\n1. Prisma Schema（prisma/schema.prisma）\n2. Prisma Client（@prisma/client）\n3. Prisma Migrate（迁移历史）",
      },
      {
        type: "code",
        title: "最小 schema",
        lang: "prisma",
        code: `// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String?
}`,
      },
      { type: "demo", kind: "schema", title: "动手：认识 Schema → 表结构" },
      {
        type: "quiz",
        questions: [
          {
            id: "i1",
            question: "Prisma 的数据模型写在哪里？",
            options: ["package.json", "schema.prisma", "index.html", "Dockerfile"],
            answer: 1,
            explain: "声明式 schema 是单一事实来源。",
          },
          {
            id: "i2",
            question: "类型安全的查询来自？",
            options: ["手写 any", "生成的 Prisma Client", "仅 SQL 字符串", "浏览器 localStorage"],
            answer: 1,
            explain: "prisma generate 生成 Client。",
          },
        ],
      },
    ],
  },
  {
    slug: "install",
    title: "安装与初始化",
    summary: "init · 依赖 · 环境变量 · 第一次 generate。",
    level: "入门",
    track: "基础",
    minutes: 10,
    official: "/orm/tools/prisma-cli/reference",
    blocks: [
      {
        type: "text",
        title: "从零搭项目",
        body: "在已有 Node 项目中：安装 prisma（dev）与 @prisma/client；运行 npx prisma init 会创建 prisma/schema.prisma 和 .env 模板。把 DATABASE_URL 指到你的 PostgreSQL / MySQL / SQLite。改 schema 后依次：migrate dev（或 db push）→ generate（migrate 通常已触发）→ 在代码里 new PrismaClient()。",
      },
      {
        type: "code",
        title: "初始化命令",
        lang: "bash",
        code: `npm install @prisma/client
npm install -D prisma

npx prisma init
# 编辑 .env 中的 DATABASE_URL
# 编辑 prisma/schema.prisma

npx prisma migrate dev --name init
# 或快速原型：npx prisma db push

npx prisma generate
npx prisma studio   # 可视化看表`,
      },
      {
        type: "tip",
        body: "开发用 migrate dev；快速试验可用 db push（不写迁移文件）。生产务必用 migrate deploy。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "in1",
            question: "prisma init 会创建？",
            options: ["仅 README", "schema.prisma + .env 模板", "整站前端", "Docker 集群"],
            answer: 1,
            explain: "脚手架 schema 与环境变量示例。",
          },
          {
            id: "in2",
            question: "生产环境迁移推荐？",
            options: ["db push", "migrate deploy", "手删表", "只用 Studio"],
            answer: 1,
            explain: "deploy 应用已有迁移，不交互。",
          },
        ],
      },
    ],
  },
  {
    slug: "schema-basics",
    title: "Schema 语法基础",
    summary: "generator · datasource · model · 字段。",
    level: "入门",
    track: "基础",
    minutes: 12,
    official: "/orm/prisma-schema/overview",
    blocks: [
      {
        type: "text",
        title: "三大块",
        body: "schema.prisma 通常分三块：\n• generator：如何生成 Client（provider、输出目录、previewFeatures）\n• datasource：数据库类型与连接串\n• model / enum：业务表与枚举\n\n字段写法：名称 + 类型 + 属性（@id @unique @default @map 等）。表/列映射用 @@map / @map，可让 Prisma 模型名与 DB 物理名分离。",
      },
      {
        type: "code",
        title: "字段与属性",
        lang: "prisma",
        code: `model Post {
  id        String   @id @default(cuid())
  title     String
  content   String?  @db.Text
  published Boolean  @default(false)
  views     Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("posts")
  @@index([published, createdAt])
}`,
      },
      { type: "demo", kind: "schema", title: "对照：字段如何变成列" },
      {
        type: "quiz",
        questions: [
          {
            id: "sb1",
            question: "@updatedAt 的作用？",
            options: ["仅文档", "更新时自动写时间", "主键", "加密"],
            answer: 1,
            explain: "Client 在 update 时自动维护。",
          },
          {
            id: "sb2",
            question: "@@map 控制？",
            options: ["JS 变量名", "数据库表名映射", "HTTP 路由", "主题色"],
            answer: 1,
            explain: "模型名与物理表名解耦。",
          },
        ],
      },
    ],
  },
  {
    slug: "field-types",
    title: "标量类型与默认值",
    summary: "String · Int · Boolean · DateTime · Json · Bytes。",
    level: "入门",
    track: "基础",
    minutes: 10,
    official: "/orm/reference/prisma-schema-reference#model-field-scalar-types",
    blocks: [
      {
        type: "text",
        title: "常用类型",
        body: "Prisma 标量：String、Boolean、Int、BigInt、Float、Decimal、DateTime、Json、Bytes、Unsupported。可选字段加 ?。数组用 Type[]（需数据库支持，如 Postgres）。\n\n@default 支持字面量、now()、autoincrement()、cuid()、uuid()、dbgenerated()。枚举用 enum 块定义。",
      },
      {
        type: "code",
        title: "类型与 enum",
        lang: "prisma",
        code: `enum Role {
  USER
  ADMIN
  EDITOR
}

model Account {
  id        String   @id @default(uuid())
  email     String   @unique
  role      Role     @default(USER)
  meta      Json?
  balance   Decimal  @db.Decimal(12, 2)
  tags      String[]
  createdAt DateTime @default(now())
}`,
      },
      {
        type: "tip",
        body: "Decimal 用于金额；Float 有精度坑。Postgres 数组类型很香，MySQL 则多用 Json。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "ft1",
            question: "金额字段更推荐？",
            options: ["Float", "Decimal", "Boolean", "Bytes"],
            answer: 1,
            explain: "十进制精确表示。",
          },
          {
            id: "ft2",
            question: "可选字段语法？",
            options: ["String!", "String?", "maybe String", "String|null 关键字"],
            answer: 1,
            explain: "类型后加 ?。",
          },
        ],
      },
    ],
  },
  {
    slug: "client-crud",
    title: "Client CRUD 入门",
    summary: "create · findMany · update · delete。",
    level: "入门",
    track: "基础",
    minutes: 14,
    official: "/orm/prisma-client/queries/crud",
    blocks: [
      {
        type: "text",
        title: "四个动词",
        body: "拿到 PrismaClient 后，每个 model 有一组委托方法：create / createMany、findUnique / findFirst / findMany、update / updateMany、upsert、delete / deleteMany、count、aggregate、groupBy。\n\nfindUnique 需要唯一约束字段；findFirst 更灵活但不保证唯一。写操作返回受影响记录（或 count）。",
      },
      {
        type: "code",
        title: "对应源码 · CRUD",
        lang: "ts",
        code: `import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Create
const user = await prisma.user.create({
  data: { email: "ada@prisma.dev", name: "Ada" },
});

// Read
const list = await prisma.user.findMany({ orderBy: { id: "asc" } });
const one = await prisma.user.findUnique({ where: { email: "ada@prisma.dev" } });

// Update
await prisma.user.update({
  where: { id: user.id },
  data: { name: "Ada Lovelace" },
});

// Delete
await prisma.user.delete({ where: { id: user.id } });`,
      },
      { type: "demo", kind: "crud", title: "动手：内存模拟 CRUD" },
      {
        type: "quiz",
        questions: [
          {
            id: "c1",
            question: "按唯一 email 查一条用？",
            options: ["findMany", "findUnique", "groupBy", "$queryRaw 必须"],
            answer: 1,
            explain: "唯一字段 → findUnique。",
          },
          {
            id: "c2",
            question: "create 的数据放在？",
            options: ["where", "data", "include 顶层", "select 顶层"],
            answer: 1,
            explain: "写入用 data。",
          },
        ],
      },
    ],
  },
  {
    slug: "client-lifecycle",
    title: "Client 生命周期",
    summary: "单例 · 连接 · $connect / $disconnect。",
    level: "入门",
    track: "基础",
    minutes: 10,
    official: "/orm/prisma-client/setup-and-configuration/databases-connections",
    blocks: [
      {
        type: "text",
        title: "别每次 new 一个",
        body: "开发环境热重载容易创建多个 PrismaClient，耗尽连接。Next.js / 全栈框架里用全局单例模式缓存。显式 $connect 可选（首次查询会懒连接）；优雅退出时 $disconnect。Serverless 注意连接数与 driver adapter。",
      },
      {
        type: "code",
        title: "单例模式",
        lang: "ts",
        code: `import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}`,
      },
      { type: "demo", kind: "client", title: "对照：单例 vs 多次实例" },
      {
        type: "quiz",
        questions: [
          {
            id: "cl1",
            question: "热重载反复 new Client 的风险？",
            options: ["更快", "连接池耗尽", "自动加密", "无影响"],
            answer: 1,
            explain: "每个实例占连接。",
          },
        ],
      },
    ],
  },
  {
    slug: "relation-11",
    title: "一对一关系",
    summary: "User ↔ Profile：字段侧与引用侧。",
    level: "入门",
    track: "模型关系",
    minutes: 12,
    official: "/orm/prisma-schema/data-model/relations/one-to-one-relations",
    blocks: [
      {
        type: "text",
        title: "1-1 怎么建模",
        body: "一对一：一边有外键（@unique 的标量 + @relation）。Prisma 要求显式 relation 字段双向声明。常见：User 有可选 Profile；Profile.userId 唯一，保证一人一份资料。",
      },
      {
        type: "code",
        title: "1-1 Schema",
        lang: "prisma",
        code: `model User {
  id      Int      @id @default(autoincrement())
  email   String   @unique
  profile Profile?
}

model Profile {
  id     Int    @id @default(autoincrement())
  bio    String?
  userId Int    @unique
  user   User   @relation(fields: [userId], references: [id])
}`,
      },
      { type: "demo", kind: "relations", title: "可视化：User–Profile" },
      {
        type: "quiz",
        questions: [
          {
            id: "r11",
            question: "1-1 外键侧通常要？",
            options: ["@unique", "@ignore", "去掉 id", "必须数组"],
            answer: 0,
            explain: "外键唯一才能保证一对一。",
          },
        ],
      },
    ],
  },
  {
    slug: "relation-1n",
    title: "一对多关系",
    summary: "User → Post[] 最常见建模。",
    level: "入门",
    track: "模型关系",
    minutes: 12,
    official: "/orm/prisma-schema/data-model/relations/one-to-many-relations",
    blocks: [
      {
        type: "text",
        title: "1-n",
        body: "一对多：多的一方持有外键。User.posts 是 Post[]；Post.author 指向 User，Post.authorId 为外键。删除策略用 onDelete: Cascade | SetNull | Restrict 等，避免孤儿数据。",
      },
      {
        type: "code",
        title: "1-n Schema",
        lang: "prisma",
        code: `model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  posts Post[]
}

model Post {
  id       Int    @id @default(autoincrement())
  title    String
  authorId Int
  author   User   @relation(fields: [authorId], references: [id], onDelete: Cascade)
}`,
      },
      { type: "demo", kind: "relations", title: "动手：作者与文章" },
      {
        type: "quiz",
        questions: [
          {
            id: "r1n",
            question: "外键字段应放在？",
            options: ["一的一方", "多的一方", "第三张无关表", "enum 里"],
            answer: 1,
            explain: "多端持有 FK。",
          },
        ],
      },
    ],
  },
  {
    slug: "relation-nn",
    title: "多对多关系",
    summary: "显式中间表 vs 隐式 many-to-many。",
    level: "进阶",
    track: "模型关系",
    minutes: 14,
    official: "/orm/prisma-schema/data-model/relations/many-to-many-relations",
    blocks: [
      {
        type: "text",
        title: "两种多对多",
        body: "隐式 m-n：两边都写 Type[]，Prisma 自动建关系表（适合纯关联、无额外字段）。显式 m-n：自己建 PostTag 中间模型，可存 assignedAt、排序等。生产业务几乎都用显式中间表。",
      },
      {
        type: "code",
        title: "显式中间表",
        lang: "prisma",
        code: `model Post {
  id   Int       @id @default(autoincrement())
  title String
  tags PostTag[]
}

model Tag {
  id    Int       @id @default(autoincrement())
  name  String    @unique
  posts PostTag[]
}

model PostTag {
  postId     Int
  tagId      Int
  assignedAt DateTime @default(now())
  post       Post     @relation(fields: [postId], references: [id])
  tag        Tag      @relation(fields: [tagId], references: [id])

  @@id([postId, tagId])
}`,
      },
      { type: "demo", kind: "relations", title: "对照：文章 ↔ 标签" },
      {
        type: "quiz",
        questions: [
          {
            id: "rnn",
            question: "中间表要额外字段时选？",
            options: ["隐式 m-n", "显式中间 model", "只用 Json", "禁止关联"],
            answer: 1,
            explain: "显式表可挂业务字段。",
          },
        ],
      },
    ],
  },
  {
    slug: "relation-self",
    title: "自关联与命名关系",
    summary: "树形结构、多个关系到同一模型。",
    level: "进阶",
    track: "模型关系",
    minutes: 10,
    official: "/orm/prisma-schema/data-model/relations/self-relations",
    blocks: [
      {
        type: "text",
        title: "自关联",
        body: "评论盖楼、组织树：模型关联自己。两个关系字段必须用 @relation(\"Name\") 成对命名。同一对模型之间存在多条关系时（如 User 的 posts 与 favorites）也要命名区分。",
      },
      {
        type: "code",
        title: "评论树",
        lang: "prisma",
        code: `model Comment {
  id        Int       @id @default(autoincrement())
  body      String
  parentId  Int?
  parent    Comment?  @relation("Thread", fields: [parentId], references: [id])
  children  Comment[] @relation("Thread")
}`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "rs1",
            question: "同一模型多条关系时？",
            options: ["可省略名", "必须 @relation 命名配对", "只能一张表", "用 float"],
            answer: 1,
            explain: "命名区分关系边。",
          },
        ],
      },
    ],
  },
  {
    slug: "where-filters",
    title: "where 过滤",
    summary: "equals · in · contains · AND/OR/NOT。",
    level: "入门",
    track: "查询精进",
    minutes: 14,
    official: "/orm/prisma-client/queries/filtering-and-sorting",
    blocks: [
      {
        type: "text",
        title: "过滤器全家桶",
        body: "where 支持 equals、not、in、notIn、lt/lte/gt/gte、contains/startsWith/endsWith（可 mode: insensitive）、以及 AND / OR / NOT 组合。关系过滤：posts: { some | every | none: { ... } }。",
      },
      {
        type: "code",
        title: "组合条件",
        lang: "ts",
        code: `const posts = await prisma.post.findMany({
  where: {
    AND: [
      { published: true },
      {
        OR: [
          { title: { contains: "prisma", mode: "insensitive" } },
          { author: { email: { endsWith: "@acme.com" } } },
        ],
      },
      { tags: { some: { tag: { name: "orm" } } } },
    ],
  },
  orderBy: { createdAt: "desc" },
});`,
      },
      { type: "demo", kind: "where", title: "动手：拼 where 看结果" },
      {
        type: "quiz",
        questions: [
          {
            id: "w1",
            question: "「至少一篇已发布文章」用？",
            options: ["posts: { none }", "posts: { some: { published: true } }", "posts: true", "include only"],
            answer: 1,
            explain: "some 表示存在匹配。",
          },
        ],
      },
    ],
  },
  {
    slug: "select-include",
    title: "select 与 include",
    summary: "控制返回形状，避免过度取数。",
    level: "入门",
    track: "查询精进",
    minutes: 12,
    official: "/orm/prisma-client/queries/select-fields",
    blocks: [
      {
        type: "text",
        title: "两种投影",
        body: "select：白名单字段（可嵌套关系 select）。include：在完整标量基础上嵌套关系。二者不要在同一层混用冲突语义——嵌套时 select 内写关系字段即可。默认不加载关系，需显式 include/select。",
      },
      {
        type: "code",
        title: "select vs include",
        lang: "ts",
        code: `// 只要部分字段
const slim = await prisma.user.findMany({
  select: { id: true, email: true, posts: { select: { title: true } } },
});

// 全字段 + 关系
const full = await prisma.user.findMany({
  include: { posts: { where: { published: true }, take: 5 } },
});`,
      },
      { type: "demo", kind: "include-select", title: "对照：返回 JSON 形状" },
      {
        type: "quiz",
        questions: [
          {
            id: "si1",
            question: "默认 findMany 会带出关系吗？",
            options: ["会", "不会，需 include/select", "仅 1-1 会", "随机"],
            answer: 1,
            explain: "惰性，显式加载。",
          },
        ],
      },
    ],
  },
  {
    slug: "pagination-sort",
    title: "排序与分页",
    summary: "orderBy · skip/take · cursor。",
    level: "入门",
    track: "查询精进",
    minutes: 12,
    official: "/orm/prisma-client/queries/pagination",
    blocks: [
      {
        type: "text",
        title: "偏移 vs 游标",
        body: "offset 分页：skip + take，实现简单，深页性能差。cursor 分页：以唯一有序字段定位，适合无限滚动。orderBy 可多字段、可按关系字段排序。记得与稳定排序键组合，避免翻页抖动。",
      },
      {
        type: "code",
        title: "两种分页",
        lang: "ts",
        code: `// Offset
const page2 = await prisma.post.findMany({
  skip: 10,
  take: 10,
  orderBy: { id: "asc" },
});

// Cursor
const more = await prisma.post.findMany({
  take: 10,
  skip: 1,
  cursor: { id: lastId },
  orderBy: { id: "asc" },
});`,
      },
      { type: "demo", kind: "pagination", title: "动手：翻页" },
      {
        type: "quiz",
        questions: [
          {
            id: "p1",
            question: "无限滚动更适合？",
            options: ["仅 skip 很大", "cursor 分页", "deleteMany", "groupBy"],
            answer: 1,
            explain: "游标稳定高效。",
          },
        ],
      },
    ],
  },
  {
    slug: "nested-writes",
    title: "嵌套写入",
    summary: "create 时顺带建关系；connect / disconnect。",
    level: "进阶",
    track: "查询精进",
    minutes: 14,
    official: "/orm/prisma-client/queries/relation-queries",
    blocks: [
      {
        type: "text",
        title: "一次写多层",
        body: "嵌套写入：在 create/update 的 data 里用 create、connect、connectOrCreate、disconnect、set、delete、update 操作关系。适合「注册用户并建默认资料」「发文并打标签」。复杂批量仍建议事务拆分。",
      },
      {
        type: "code",
        title: "嵌套 create + connect",
        lang: "ts",
        code: `const user = await prisma.user.create({
  data: {
    email: "linus@example.com",
    profile: { create: { bio: "I write kernels" } },
    posts: {
      create: [
        { title: "Hello Prisma", published: true },
        { title: "Draft", published: false },
      ],
    },
  },
  include: { profile: true, posts: true },
});

await prisma.post.update({
  where: { id: 1 },
  data: {
    tags: {
      connectOrCreate: {
        where: { name: "orm" },
        create: { name: "orm" },
      },
    },
  },
});`,
      },
      { type: "demo", kind: "nested-write", title: "动手：嵌套创建" },
      {
        type: "quiz",
        questions: [
          {
            id: "nw1",
            question: "关联已存在记录用？",
            options: ["create", "connect", "drop", "migrate"],
            answer: 1,
            explain: "connect 挂已有 id/唯一键。",
          },
        ],
      },
    ],
  },
  {
    slug: "upsert-update-many",
    title: "upsert 与批量写",
    summary: "存在则更新，不存在则创建；updateMany。",
    level: "进阶",
    track: "查询精进",
    minutes: 10,
    official: "/orm/reference/prisma-client-reference#upsert",
    blocks: [
      {
        type: "text",
        title: "幂等写入",
        body: "upsert 需要 where 唯一条件 + create + update。updateMany / deleteMany 返回 { count }，不返回行。createMany 适合批量插入（跳过嵌套、部分库支持 skipDuplicates）。",
      },
      {
        type: "code",
        title: "upsert",
        lang: "ts",
        code: `await prisma.user.upsert({
  where: { email: "ada@prisma.dev" },
  create: { email: "ada@prisma.dev", name: "Ada" },
  update: { name: "Ada Lovelace" },
});

const { count } = await prisma.post.updateMany({
  where: { published: false, authorId: 1 },
  data: { published: true },
});`,
      },
      { type: "demo", kind: "upsert", title: "动手：upsert 幂等" },
      {
        type: "quiz",
        questions: [
          {
            id: "up1",
            question: "upsert 的 where 需要？",
            options: ["任意字段", "唯一约束字段", "必须是关系", "只能 id=1"],
            answer: 1,
            explain: "唯一才能判定存在。",
          },
        ],
      },
    ],
  },
  {
    slug: "aggregate-group",
    title: "聚合与 groupBy",
    summary: "count · aggregate · groupBy。",
    level: "进阶",
    track: "查询精进",
    minutes: 12,
    official: "/orm/prisma-client/queries/aggregation-grouping-summarizing",
    blocks: [
      {
        type: "text",
        title: "统计查询",
        body: "count 可带 where / select。aggregate 提供 _count _avg _sum _min _max。groupBy 按字段分组，配合 having 过滤组。复杂分析仍可 $queryRaw。",
      },
      {
        type: "code",
        title: "聚合示例",
        lang: "ts",
        code: `const total = await prisma.post.count({ where: { published: true } });

const stats = await prisma.post.aggregate({
  _avg: { views: true },
  _max: { views: true },
  where: { published: true },
});

const byAuthor = await prisma.post.groupBy({
  by: ["authorId"],
  _count: { _all: true },
  _sum: { views: true },
  orderBy: { _count: { authorId: "desc" } },
  having: { authorId: { _count: { gt: 2 } } },
});`,
      },
      { type: "demo", kind: "aggregate", title: "动手：看统计" },
      {
        type: "quiz",
        questions: [
          {
            id: "ag1",
            question: "按作者统计文章数用？",
            options: ["findUnique", "groupBy", "migrate", "$disconnect"],
            answer: 1,
            explain: "分组聚合。",
          },
        ],
      },
    ],
  },
  {
    slug: "transactions",
    title: "事务",
    summary: "顺序数组事务 vs 交互式 $transaction。",
    level: "进阶",
    track: "查询精进",
    minutes: 14,
    official: "/orm/prisma-client/queries/transactions",
    blocks: [
      {
        type: "text",
        title: "两种事务",
        body: "1) 数组形式：prisma.$transaction([op1, op2]) 顺序执行，任一步失败回滚。\n2) 交互式：prisma.$transaction(async (tx) => { ... })，用 tx 代替 prisma 做依赖读写。可设 maxWait、timeout、isolationLevel。",
      },
      {
        type: "code",
        title: "转账示例",
        lang: "ts",
        code: `await prisma.$transaction(async (tx) => {
  const from = await tx.account.update({
    where: { id: fromId },
    data: { balance: { decrement: amount } },
  });
  if (from.balance.lt(0)) throw new Error("Insufficient");
  await tx.account.update({
    where: { id: toId },
    data: { balance: { increment: amount } },
  });
});`,
      },
      { type: "demo", kind: "transaction", title: "动手：事务成功 / 回滚" },
      {
        type: "quiz",
        questions: [
          {
            id: "tx1",
            question: "交互式事务回调参数应使用？",
            options: ["全局 prisma", "回调里的 tx", "另一个 new Client", "fetch"],
            answer: 1,
            explain: "所有读写走同一 tx。",
          },
        ],
      },
    ],
  },
  {
    slug: "raw-sql",
    title: "Raw SQL",
    summary: "$queryRaw · $executeRaw · 防注入。",
    level: "进阶",
    track: "查询精进",
    minutes: 10,
    official: "/orm/prisma-client/using-raw-sql",
    blocks: [
      {
        type: "text",
        title: "何时下沉 SQL",
        body: "复杂报表、窗口函数、数据库特性可用 Raw。优先 Prisma.sql 标签模板做参数绑定，避免字符串拼接 SQL 注入。$queryRaw 返回行；$executeRaw 返回影响行数。TypedSQL / 视图也可建模。",
      },
      {
        type: "code",
        title: "安全 raw",
        lang: "ts",
        code: `import { Prisma } from "@prisma/client";

const minViews = 100;
const rows = await prisma.$queryRaw<
  Array<{ id: number; title: string }>
>\`SELECT id, title FROM posts WHERE views > \${minViews} ORDER BY views DESC\`;

// 危险：不要这样拼字符串
// await prisma.$queryRawUnsafe(\`... \${userInput}\`)`,
      },
      { type: "demo", kind: "raw", title: "对照：参数化 vs 拼接" },
      {
        type: "quiz",
        questions: [
          {
            id: "rw1",
            question: "防 SQL 注入应？",
            options: ["字符串拼接用户输入", "标签模板参数绑定", "关闭数据库", "只用 console.log"],
            answer: 1,
            explain: "参数化查询。",
          },
        ],
      },
    ],
  },
  {
    slug: "migrate-dev",
    title: "Migrate 开发流",
    summary: "migrate dev · 命名 · 历史。",
    level: "入门",
    track: "迁移与运维",
    minutes: 12,
    official: "/orm/prisma-migrate/getting-started",
    blocks: [
      {
        type: "text",
        title: "改 schema → 迁移",
        body: "改 schema 后运行 npx prisma migrate dev --name add_posts，Prisma 生成 SQL 迁移、应用到开发库、重新 generate。迁移目录 prisma/migrations 应入库。漂移（手工改库）会让 migrate 报错，需谨慎 resolve。",
      },
      {
        type: "code",
        title: "常用命令",
        lang: "bash",
        code: `npx prisma migrate dev --name init
npx prisma migrate dev --name add_profile
npx prisma migrate status
npx prisma migrate reset   # 开发环境清空并重放（毁数据！）
npx prisma db push         # 无迁移文件的快速同步（原型）`,
      },
      { type: "demo", kind: "migration", title: "演练：迁移时间线" },
      {
        type: "quiz",
        questions: [
          {
            id: "md1",
            question: "迁移文件应该？",
            options: ["加入 .gitignore", "提交到 Git", "只放 /tmp", "每天删除"],
            answer: 1,
            explain: "团队共享同一历史。",
          },
        ],
      },
    ],
  },
  {
    slug: "migrate-deploy",
    title: "生产迁移 deploy",
    summary: "CI/CD 中 migrate deploy。",
    level: "进阶",
    track: "迁移与运维",
    minutes: 10,
    official: "/orm/prisma-migrate/workflows/development-and-production",
    blocks: [
      {
        type: "text",
        title: "生产只 apply",
        body: "生产/CI 使用 prisma migrate deploy：应用尚未应用的迁移，不创建新迁移、不重置。扩展策略：先兼容旧代码的迁移 → 部署新代码 → 再清理列。大表变更考虑 online migration 工具。",
      },
      {
        type: "code",
        title: "CI 片段",
        lang: "bash",
        code: `npx prisma migrate deploy
npx prisma generate
node dist/server.js`,
      },
      {
        type: "tip",
        body: "永远不要在生产跑 migrate reset。备份优先。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "mp1",
            question: "生产推荐？",
            options: ["migrate dev", "migrate deploy", "migrate reset", "db push --force-reset"],
            answer: 1,
            explain: "非交互应用迁移。",
          },
        ],
      },
    ],
  },
  {
    slug: "seeding",
    title: "数据库 Seed",
    summary: "prisma db seed 填充演示数据。",
    level: "入门",
    track: "迁移与运维",
    minutes: 10,
    official: "/orm/prisma-migrate/workflows/seeding",
    blocks: [
      {
        type: "text",
        title: "可重复的种子",
        body: "在 package.json 配置 prisma.seed，编写 seed.ts 用 Client 写入基础数据。migrate reset 会自动 seed。幂等可用 upsert。区分「开发演示数据」与「生产必须的字典数据」。",
      },
      {
        type: "code",
        title: "seed.ts",
        lang: "ts",
        code: `import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: "demo@prisma.dev" },
    update: {},
    create: {
      email: "demo@prisma.dev",
      name: "Demo",
      posts: { create: { title: "Welcome", published: true } },
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });`,
      },
      { type: "demo", kind: "seed", title: "动手：一键 Seed" },
      {
        type: "quiz",
        questions: [
          {
            id: "sd1",
            question: "seed 适合？",
            options: ["生产每秒写入", "开发/演示初始数据", "替代迁移", "删库"],
            answer: 1,
            explain: "可重复初始化。",
          },
        ],
      },
    ],
  },
  {
    slug: "introspection",
    title: "Introspection 与 db pull",
    summary: "从已有库反推 schema。",
    level: "进阶",
    track: "迁移与运维",
    minutes: 8,
    official: "/orm/prisma-schema/introspection",
    blocks: [
      {
        type: "text",
        title: "棕地项目",
        body: "已有数据库：npx prisma db pull 生成 schema，再 prisma generate。可与 baseline 迁移结合，把现状认作初始迁移。检查命名、关系是否符合预期，必要时手工润色 schema。",
      },
      {
        type: "code",
        title: "命令",
        lang: "bash",
        code: `npx prisma db pull
npx prisma generate
# 可选：整理关系名、加 @@map 等后
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "it1",
            question: "db pull 的作用？",
            options: ["删除数据库", "从 DB 生成 schema", "部署前端", "发邮件"],
            answer: 1,
            explain: "逆向工程 schema。",
          },
        ],
      },
    ],
  },
  {
    slug: "studio-cli",
    title: "Prisma Studio 与 CLI",
    summary: "可视化浏览；常用 CLI 地图。",
    level: "入门",
    track: "迁移与运维",
    minutes: 8,
    official: "/orm/tools/prisma-studio",
    blocks: [
      {
        type: "text",
        title: "工具箱",
        body: "prisma studio 本地打开数据浏览器。format 格式化 schema；validate 校验；version 查版本。generate 只生成 Client。不要把 Studio 暴露到公网。",
      },
      {
        type: "code",
        title: "CLI 速览",
        lang: "bash",
        code: `npx prisma -h
npx prisma validate
npx prisma format
npx prisma generate
npx prisma studio
npx prisma migrate status`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "st1",
            question: "Studio 定位？",
            options: ["生产公网后台", "本地开发数据浏览器", "替代 Client", "CDN"],
            answer: 1,
            explain: "开发期可视化。",
          },
        ],
      },
    ],
  },
  {
    slug: "soft-delete",
    title: "软删除模式",
    summary: "deletedAt + 中间件 / 扩展过滤。",
    level: "进阶",
    track: "进阶模式",
    minutes: 12,
    official: "/orm/prisma-client/client-extensions",
    blocks: [
      {
        type: "text",
        title: "逻辑删除",
        body: "加 deletedAt DateTime?，业务删除改为 update。全局过滤可用 Client Extension 的 query 钩子，在 findMany 等自动附加 deletedAt: null。管理端查询可显式绕过。",
      },
      {
        type: "code",
        title: "Extension 过滤",
        lang: "ts",
        code: `const prisma = new PrismaClient().$extends({
  query: {
    post: {
      async findMany({ args, query }) {
        args.where = { ...args.where, deletedAt: null };
        return query(args);
      },
    },
  },
});`,
      },
      { type: "demo", kind: "soft-delete", title: "动手：软删除" },
      {
        type: "quiz",
        questions: [
          {
            id: "sf1",
            question: "软删除通常设置？",
            options: ["物理 DROP TABLE", "deletedAt 时间戳", "改主键为 null", "关闭 DB"],
            answer: 1,
            explain: "标记删除时间。",
          },
        ],
      },
    ],
  },
  {
    slug: "middleware-extensions",
    title: "中间件与 Client Extensions",
    summary: "日志、多租户、结果变换。",
    level: "进阶",
    track: "进阶模式",
    minutes: 12,
    official: "/orm/prisma-client/client-extensions",
    blocks: [
      {
        type: "text",
        title: "扩展优先",
        body: "传统 $use 中间件仍可用，但 Client Extensions 是推荐方向：query（改参数/结果）、result（计算字段）、model（自定义方法）、client（顶层方法）。适合审计日志、租户隔离、软删除、bem 业务封装。",
      },
      {
        type: "code",
        title: "result 计算字段",
        lang: "ts",
        code: `const prisma = new PrismaClient().$extends({
  result: {
    user: {
      displayName: {
        needs: { name: true, email: true },
        compute(user) {
          return user.name ?? user.email.split("@")[0];
        },
      },
    },
  },
});`,
      },
      { type: "demo", kind: "middleware", title: "动手：查询日志钩子" },
      {
        type: "quiz",
        questions: [
          {
            id: "ex1",
            question: "给模型加计算字段用 extension 的？",
            options: ["result", "migrate", "studio", "db pull"],
            answer: 0,
            explain: "result.compute。",
          },
        ],
      },
    ],
  },
  {
    slug: "error-handling",
    title: "错误码与处理",
    summary: "P2002 唯一冲突 · P2025 未找到。",
    level: "进阶",
    track: "进阶模式",
    minutes: 10,
    official: "/orm/reference/error-reference",
    blocks: [
      {
        type: "text",
        title: "可预期失败",
        body: "PrismaClientKnownRequestError 带 code：P2002 唯一约束、P2003 外键、P2025 记录不存在、P2034 事务冲突等。API 层映射为 409/404/400。开发期看 meta.target 很有用。",
      },
      {
        type: "code",
        title: "捕获唯一冲突",
        lang: "ts",
        code: `import { Prisma } from "@prisma/client";

try {
  await prisma.user.create({ data: { email } });
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
    throw new Error("Email already registered");
  }
  throw e;
}`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "er1",
            question: "唯一约束冲突错误码？",
            options: ["P2025", "P2002", "ECONNRESET", "404"],
            answer: 1,
            explain: "P2002 unique constraint。",
          },
        ],
      },
    ],
  },
  {
    slug: "with-nodejs",
    title: "接入 Express / Fastify",
    summary: "API 路由里用 Prisma 的标准姿势。",
    level: "实战",
    track: "工程化",
    minutes: 12,
    official: "/orm/more/help-and-troubleshooting/nextjs-help",
    blocks: [
      {
        type: "text",
        title: "服务端集成",
        body: "在路由 handler 中 import 单例 prisma，做输入校验（zod）→ Client 调用 → 映射错误。关闭时 hook 进程信号 $disconnect。避免在请求路径反复 new PrismaClient。",
      },
      {
        type: "code",
        title: "Express 示例",
        lang: "ts",
        code: `import express from "express";
import { prisma } from "./db";

const app = express();
app.use(express.json());

app.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({ take: 50 });
  res.json(users);
});

app.post("/users", async (req, res) => {
  const user = await prisma.user.create({ data: req.body });
  res.status(201).json(user);
});

app.listen(3000);`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "nd1",
            question: "每个请求 new PrismaClient？",
            options: ["推荐", "不推荐，用单例", "必须", "仅浏览器"],
            answer: 1,
            explain: "连接与性能。",
          },
        ],
      },
    ],
  },
  {
    slug: "with-nextjs",
    title: "Next.js App Router 实践",
    summary: "Server Components · Route Handlers · 单例。",
    level: "实战",
    track: "工程化",
    minutes: 12,
    official: "/orm/more/help-and-troubleshooting/nextjs-help",
    blocks: [
      {
        type: "text",
        title: "只在服务端",
        body: "Prisma 不能进浏览器 bundle。放在 Server Component、server action、route handler。dev 热重载用 globalThis 单例。Edge Runtime 需 driver adapters / Accelerate，默认 Node runtime 最省心。",
      },
      {
        type: "code",
        title: "Server Component",
        lang: "tsx",
        code: `import { prisma } from "@/lib/prisma";

export default async function Page() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "nx1",
            question: "Prisma 可以在 useEffect 里直接用吗？",
            options: ["可以随便", "不行，仅服务端", "必须", "仅 CSS"],
            answer: 1,
            explain: "Client 依赖 Node/DB。",
          },
        ],
      },
    ],
  },
  {
    slug: "testing",
    title: "测试策略",
    summary: "测试库 · 事务回滚 · mock Client。",
    level: "实战",
    track: "工程化",
    minutes: 12,
    official: "/orm/prisma-client/testing",
    blocks: [
      {
        type: "text",
        title: "怎么测",
        body: "集成测试：独立 TEST_DATABASE_URL + migrate deploy + 每测前后清理。或用事务/truncate。单元测试：mock PrismaClient 委托。避免测到共享开发库。Docker Compose 起 Postgres 很常见。",
      },
      {
        type: "code",
        title: "vitest 伪例",
        lang: "ts",
        code: `import { beforeEach, expect, test } from "vitest";
import { prisma } from "../src/db";

beforeEach(async () => {
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();
});

test("creates user", async () => {
  const u = await prisma.user.create({ data: { email: "t@t.com" } });
  expect(u.email).toBe("t@t.com");
});`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "ts1",
            question: "集成测试数据库应？",
            options: ["和生产同一个", "独立测试库", "不需要库", "只用 localStorage"],
            answer: 1,
            explain: "隔离数据。",
          },
        ],
      },
    ],
  },
  {
    slug: "performance",
    title: "性能与 N+1",
    summary: "include 一次取齐 · 索引 · 连接池。",
    level: "进阶",
    track: "工程化",
    minutes: 12,
    official: "/orm/prisma-client/queries/query-optimization-performance",
    blocks: [
      {
        type: "text",
        title: "常见坑",
        body: "N+1：循环里 findUnique 关系 → 改用 include/select 一次查询。只 select 需要的字段。为 where/orderBy 加 @@index。连接串加 connection_limit。大结果流式/分页。打开 query log 看 SQL。",
      },
      {
        type: "code",
        title: "避免 N+1",
        lang: "ts",
        code: `// 差：N+1
for (const id of ids) {
  await prisma.post.findMany({ where: { authorId: id } });
}

// 好：一次
const posts = await prisma.post.findMany({
  where: { authorId: { in: ids } },
  include: { author: { select: { email: true } } },
});`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "pf1",
            question: "循环内逐个查关系容易导致？",
            options: ["N+1 查询", "自动索引", "免费 CDN", "类型消失"],
            answer: 0,
            explain: "用 include / in 批查。",
          },
        ],
      },
    ],
  },
  {
    slug: "multi-schema-deploy",
    title: "多环境与部署清单",
    summary: "env · generate · migrate · 只读副本。",
    level: "实战",
    track: "工程化",
    minutes: 10,
    official: "/orm/prisma-client/setup-and-configuration/databases-connections",
    blocks: [
      {
        type: "text",
        title: "上线检查表",
        body: "1) DATABASE_URL 密钥管理\n2) build 时 prisma generate\n3) release 阶段 migrate deploy\n4) 连接池（PgBouncer 时注意 schema/params）\n5) 日志与错误监控\n6) 备份与回滚预案\npreviewFeatures 上线前确认稳定。",
      },
      {
        type: "code",
        title: "package.json scripts",
        lang: "json",
        code: `{
  "scripts": {
    "postinstall": "prisma generate",
    "build": "prisma generate && tsc",
    "db:deploy": "prisma migrate deploy",
    "db:seed": "prisma db seed"
  }
}`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "dep1",
            question: "构建镜像时常加？",
            options: ["prisma generate", "migrate reset", "删除 migrations", "关闭 TS"],
            answer: 0,
            explain: "保证 Client 生成。",
          },
        ],
      },
    ],
  },
  {
    slug: "prisma-accelerate",
    title: "连接池与 Accelerate 概念",
    summary: "Serverless 连接 · 缓存概览。",
    level: "进阶",
    track: "进阶模式",
    minutes: 10,
    official: "/accelerate/getting-started",
    blocks: [
      {
        type: "text",
        title: "Serverless 痛点",
        body: "函数实例多 → 连接风暴。方案：Data Proxy / Accelerate、driver adapters（如 @prisma/adapter-pg + PgBouncer）、限制实例并发。Accelerate 还提供查询缓存。权衡延迟、一致性、成本。",
      },
      {
        type: "tip",
        body: "传统长驻 Node 服务用好连接池通常足够；Serverless 再考虑代理。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "ac1",
            question: "Serverless 上 Prisma 常见问题？",
            options: ["CSS 失效", "数据库连接数打满", "只能用 Mongo", "不能 TypeScript"],
            answer: 1,
            explain: "连接管理是关键。",
          },
        ],
      },
    ],
  },
  {
    slug: "interview",
    title: "面试串讲",
    summary: "用一张图讲清 Prisma 能力边界。",
    level: "进阶",
    track: "进阶模式",
    minutes: 14,
    blocks: [
      {
        type: "text",
        title: "你可以这样答",
        body: "Prisma = Schema 驱动的类型安全 ORM。开发流：改 schema → migrate → generate → Client 查询。关系用 FK + @relation；查询用 where/select/include；一致性用事务；生产 migrate deploy。对比：比裸 SQL 更安全高效开发；比部分 ORM 更强类型与迁移体验。边界：超复杂 SQL/分析仓仍 raw 或专用引擎；不是迁移数据的 ETL 全家桶。",
      },
      {
        type: "code",
        title: "30 秒示例",
        lang: "ts",
        code: `// Schema 是合同，Client 是实现，Migrate 是历史
const posts = await prisma.post.findMany({
  where: { published: true },
  include: { author: true },
  orderBy: { createdAt: "desc" },
  take: 10,
});`,
      },
      {
        type: "quiz",
        questions: [
          {
            id: "iv1",
            question: "Prisma 迁移在生产应？",
            options: ["migrate reset", "migrate deploy", "删库重建", "仅 Studio 点点"],
            answer: 1,
            explain: "deploy 应用版本化 SQL。",
          },
          {
            id: "iv2",
            question: "类型安全主要来自？",
            options: ["any 满天飞", "生成的 Client 类型", "关掉 tsc", "只写 JS"],
            answer: 1,
            explain: "generate 产物。",
          },
        ],
      },
    ],
  },
  {
    slug: "capstone",
    title: "毕业作品清单",
    summary: "博客 / SaaS 最小后端验收点。",
    level: "实战",
    track: "工程化",
    minutes: 10,
    blocks: [
      {
        type: "text",
        title: "自己做一套",
        body: "选题建议：多人博客或任务板。验收：\n1) schema 含 1-1 / 1-n / m-n\n2) 迁移可重放\n3) seed 可演示\n4) CRUD + 分页过滤\n5) 至少一处事务\n6) 错误码映射\n7) 测试或手写验证脚本\n做完可到本站「工坊」对照闯关步骤。",
      },
      {
        type: "tip",
        body: "先让 migrate 与 seed 稳定，再堆业务路由。Schema 改不动时说明边界没想清。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "cap1",
            question: "毕业项目最低应包含？",
            options: ["仅 README", "关系模型 + 迁移 + CRUD", "只前端动画", "无数据库"],
            answer: 1,
            explain: "完整数据层闭环。",
          },
        ],
      },
    ],
  },
  // —— 官方对齐（reference）——
  {
    slug: "doc-schema-ref",
    title: "Schema 参考卡片",
    summary: "属性、块、注释速览。",
    level: "入门",
    track: "官方对齐",
    format: "reference",
    minutes: 6,
    official: "/orm/reference/prisma-schema-reference",
    blocks: [
      {
        type: "text",
        title: "速览",
        body: "model / enum / generator / datasource；字段属性 @id @default @unique @relation @map @updatedAt；块级 @@id @@unique @@index @@map @@ignore。注释 /// 可进文档。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "d1",
            question: "复合主键用？",
            options: ["@id 多个字段各写一次即可", "@@id([a,b])", "primary()", "无解"],
            answer: 1,
            explain: "块级 @@id。",
          },
        ],
      },
    ],
  },
  {
    slug: "doc-client-ref",
    title: "Client API 卡片",
    summary: "委托方法清单。",
    level: "入门",
    track: "官方对齐",
    format: "reference",
    minutes: 6,
    official: "/orm/reference/prisma-client-reference",
    blocks: [
      {
        type: "text",
        title: "方法地图",
        body: "findUnique findUniqueOrThrow findFirst findFirstOrThrow findMany create createMany createManyAndReturn update updateMany upsert delete deleteMany count aggregate groupBy。顶层 $transaction $queryRaw $executeRaw $connect $disconnect $on $extends。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "d2",
            question: "找不到就抛错的查询？",
            options: ["findMany", "findUniqueOrThrow", "count", "db push"],
            answer: 1,
            explain: "OrThrow 变体。",
          },
        ],
      },
    ],
  },
  {
    slug: "doc-migrate-ref",
    title: "Migrate 卡片",
    summary: "dev / deploy / resolve / diff。",
    level: "入门",
    track: "官方对齐",
    format: "reference",
    minutes: 5,
    official: "/orm/reference/prisma-cli-reference",
    blocks: [
      {
        type: "text",
        title: "命令",
        body: "migrate dev / deploy / status / resolve / reset / diff。db push / pull / seed / execute。generate / format / validate / studio / init。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "d3",
            question: "标记某迁移已应用（修历史）用？",
            options: ["migrate resolve", "studio", "format", "version"],
            answer: 0,
            explain: "resolve 处理失败/基准。",
          },
        ],
      },
    ],
  },
  {
    slug: "doc-relations-ref",
    title: "关系建模卡片",
    summary: "字段侧、引用侧、referential actions。",
    level: "入门",
    track: "官方对齐",
    format: "reference",
    minutes: 5,
    official: "/orm/prisma-schema/data-model/relations",
    blocks: [
      {
        type: "text",
        title: "要点",
        body: "fields + references 定义 FK；onDelete/onUpdate：Cascade SetNull Restrict NoAction SetDefault。必选关系 vs 可选关系影响类型与空值。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "d4",
            question: "删除用户时级联删帖子？",
            options: ["onDelete: Cascade", "onDelete: Restrict 且无处理", "去掉关系", "只用 select"],
            answer: 0,
            explain: "Cascade。",
          },
        ],
      },
    ],
  },
  {
    slug: "doc-postgres",
    title: "PostgreSQL 特性卡片",
    summary: "数组 · Json · 原生类型。",
    level: "进阶",
    track: "官方对齐",
    format: "reference",
    minutes: 5,
    official: "/orm/overview/databases/postgresql",
    blocks: [
      {
        type: "text",
        title: "Postgres + Prisma",
        body: "String[]、Json/JsonB、@db.Uuid、citext（扩展）、全文明细用原生类型注解。schema multi-schema 预览特性可用于分 schema。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "d5",
            question: "Postgres 数组字段写法？",
            options: ["String[]", "Array<String> 在 prisma 中", "list String", "只有 Json"],
            answer: 0,
            explain: "Type[]。",
          },
        ],
      },
    ],
  },
  {
    slug: "doc-mysql-sqlite",
    title: "MySQL / SQLite 卡片",
    summary: "差异与适用场景。",
    level: "入门",
    track: "官方对齐",
    format: "reference",
    minutes: 5,
    official: "/orm/overview/databases/mysql",
    blocks: [
      {
        type: "text",
        title: "选库",
        body: "SQLite：本地原型、小工具，datasource provider = \"sqlite\"。MySQL/MariaDB：注意部分类型与关系差异。生产互联网服务常见 Postgres。provider 切换后需重新 migrate。",
      },
      {
        type: "quiz",
        questions: [
          {
            id: "d6",
            question: "快速本地原型常用？",
            options: ["必须上集群 MySQL", "SQLite", "只能 Oracle", "Access"],
            answer: 1,
            explain: "文件库上手快。",
          },
        ],
      },
    ],
  },
];

export const TRACKS = [
  "基础",
  "模型关系",
  "查询精进",
  "迁移与运维",
  "工程化",
  "进阶模式",
  "官方对齐",
] as const;

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}

export function getLessonIndex(slug: string): number {
  return LESSONS.findIndex((l) => l.slug === slug);
}

export function getAdjacent(slug: string): {
  prev?: Lesson;
  next?: Lesson;
} {
  const i = getLessonIndex(slug);
  if (i < 0) return {};
  return {
    prev: i > 0 ? LESSONS[i - 1] : undefined,
    next: i < LESSONS.length - 1 ? LESSONS[i + 1] : undefined,
  };
}

export function getLessonsByTrack(track: Lesson["track"]) {
  return LESSONS.filter((l) => l.track === track);
}

export function getAllQuizQuestions(): Array<
  QuizQuestion & { lessonSlug: string; lessonTitle: string }
> {
  const out: Array<QuizQuestion & { lessonSlug: string; lessonTitle: string }> = [];
  for (const lesson of LESSONS) {
    for (const block of lesson.blocks) {
      if (block.type === "quiz") {
        for (const q of block.questions) {
          out.push({
            ...q,
            lessonSlug: lesson.slug,
            lessonTitle: lesson.title,
          });
        }
      }
    }
  }
  return out;
}

export function isCourseLesson(l: Lesson): boolean {
  if (l.format === "reference") return false;
  if (l.format === "course") return true;
  return l.track !== "官方对齐";
}

export function getCourseLessons(): Lesson[] {
  return LESSONS.filter(isCourseLesson);
}
