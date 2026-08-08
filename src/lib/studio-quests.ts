/** Prisma 工坊闯关任务 */

export type QuestId =
  | "schema"
  | "migrate"
  | "seed"
  | "create"
  | "query"
  | "relation"
  | "tx";

export type QuestDef = {
  id: QuestId;
  title: string;
  hint: string;
};

export const QUEST_DEFS: QuestDef[] = [
  {
    id: "schema",
    title: "确认 Schema",
    hint: "查看 User / Post 模型并标记已理解",
  },
  {
    id: "migrate",
    title: "模拟 migrate",
    hint: "应用 init 迁移",
  },
  {
    id: "seed",
    title: "Seed 演示数据",
    hint: "写入 demo 用户与文章",
  },
  {
    id: "create",
    title: "create 一条 Post",
    hint: "prisma.post.create",
  },
  {
    id: "query",
    title: "findMany 过滤",
    hint: "只查 published: true",
  },
  {
    id: "relation",
    title: "include author",
    hint: "关系查询带出作者",
  },
  {
    id: "tx",
    title: "跑通事务",
    hint: "成功提交一次 $transaction",
  },
];

const KEY = "prisma-learn-studio-quests-v1";

export function loadQuestDone(): QuestId[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as string[];
    return arr.filter((x): x is QuestId => QUEST_DEFS.some((q) => q.id === x));
  } catch {
    return [];
  }
}

export function saveQuestDone(ids: QuestId[]) {
  localStorage.setItem(KEY, JSON.stringify([...new Set(ids)]));
}

export function resetQuests() {
  localStorage.removeItem(KEY);
}
