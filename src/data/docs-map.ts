/** 对照 prisma.io/docs 的文档地图 */

export type DocMapItem = {
  title: string;
  official: string;
  lessonSlug?: string;
  note?: string;
};

export type DocSection = {
  title: string;
  items: DocMapItem[];
};

export const DOC_SECTIONS: DocSection[] = [
  {
    title: "入门",
    items: [
      {
        title: "Introduction",
        official: "https://www.prisma.io/docs/orm/overview/introduction",
        lessonSlug: "intro",
        note: "Prisma ORM 定位与三件套",
      },
      {
        title: "Prisma CLI",
        official: "https://www.prisma.io/docs/orm/tools/prisma-cli/reference",
        lessonSlug: "install",
        note: "init / generate / migrate / studio",
      },
    ],
  },
  {
    title: "Schema",
    items: [
      {
        title: "Schema overview",
        official: "https://www.prisma.io/docs/orm/prisma-schema/overview",
        lessonSlug: "schema-basics",
      },
      {
        title: "Scalar types",
        official:
          "https://www.prisma.io/docs/orm/reference/prisma-schema-reference#model-field-scalar-types",
        lessonSlug: "field-types",
      },
      {
        title: "Schema reference",
        official: "https://www.prisma.io/docs/orm/reference/prisma-schema-reference",
        lessonSlug: "doc-schema-ref",
      },
    ],
  },
  {
    title: "关系",
    items: [
      {
        title: "Relations",
        official: "https://www.prisma.io/docs/orm/prisma-schema/data-model/relations",
        lessonSlug: "doc-relations-ref",
      },
      {
        title: "One-to-one",
        official:
          "https://www.prisma.io/docs/orm/prisma-schema/data-model/relations/one-to-one-relations",
        lessonSlug: "relation-11",
      },
      {
        title: "One-to-many",
        official:
          "https://www.prisma.io/docs/orm/prisma-schema/data-model/relations/one-to-many-relations",
        lessonSlug: "relation-1n",
      },
      {
        title: "Many-to-many",
        official:
          "https://www.prisma.io/docs/orm/prisma-schema/data-model/relations/many-to-many-relations",
        lessonSlug: "relation-nn",
      },
      {
        title: "Self relations",
        official:
          "https://www.prisma.io/docs/orm/prisma-schema/data-model/relations/self-relations",
        lessonSlug: "relation-self",
      },
    ],
  },
  {
    title: "Client",
    items: [
      {
        title: "CRUD",
        official: "https://www.prisma.io/docs/orm/prisma-client/queries/crud",
        lessonSlug: "client-crud",
      },
      {
        title: "Filtering & sorting",
        official: "https://www.prisma.io/docs/orm/prisma-client/queries/filtering-and-sorting",
        lessonSlug: "where-filters",
      },
      {
        title: "Select fields",
        official: "https://www.prisma.io/docs/orm/prisma-client/queries/select-fields",
        lessonSlug: "select-include",
      },
      {
        title: "Pagination",
        official: "https://www.prisma.io/docs/orm/prisma-client/queries/pagination",
        lessonSlug: "pagination-sort",
      },
      {
        title: "Relation queries",
        official: "https://www.prisma.io/docs/orm/prisma-client/queries/relation-queries",
        lessonSlug: "nested-writes",
      },
      {
        title: "Aggregation",
        official:
          "https://www.prisma.io/docs/orm/prisma-client/queries/aggregation-grouping-summarizing",
        lessonSlug: "aggregate-group",
      },
      {
        title: "Transactions",
        official: "https://www.prisma.io/docs/orm/prisma-client/queries/transactions",
        lessonSlug: "transactions",
      },
      {
        title: "Raw SQL",
        official: "https://www.prisma.io/docs/orm/prisma-client/using-raw-sql",
        lessonSlug: "raw-sql",
      },
      {
        title: "Client reference",
        official: "https://www.prisma.io/docs/orm/reference/prisma-client-reference",
        lessonSlug: "doc-client-ref",
      },
      {
        title: "Client extensions",
        official: "https://www.prisma.io/docs/orm/prisma-client/client-extensions",
        lessonSlug: "middleware-extensions",
      },
      {
        title: "Error reference",
        official: "https://www.prisma.io/docs/orm/reference/error-reference",
        lessonSlug: "error-handling",
      },
      {
        title: "Database connections",
        official:
          "https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections",
        lessonSlug: "client-lifecycle",
      },
    ],
  },
  {
    title: "Migrate",
    items: [
      {
        title: "Getting started",
        official: "https://www.prisma.io/docs/orm/prisma-migrate/getting-started",
        lessonSlug: "migrate-dev",
      },
      {
        title: "Dev & production",
        official:
          "https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production",
        lessonSlug: "migrate-deploy",
      },
      {
        title: "Seeding",
        official: "https://www.prisma.io/docs/orm/prisma-migrate/workflows/seeding",
        lessonSlug: "seeding",
      },
      {
        title: "CLI reference",
        official: "https://www.prisma.io/docs/orm/reference/prisma-cli-reference",
        lessonSlug: "doc-migrate-ref",
      },
    ],
  },
  {
    title: "工具与数据库",
    items: [
      {
        title: "Prisma Studio",
        official: "https://www.prisma.io/docs/orm/tools/prisma-studio",
        lessonSlug: "studio-cli",
      },
      {
        title: "Introspection",
        official: "https://www.prisma.io/docs/orm/prisma-schema/introspection",
        lessonSlug: "introspection",
      },
      {
        title: "PostgreSQL",
        official: "https://www.prisma.io/docs/orm/overview/databases/postgresql",
        lessonSlug: "doc-postgres",
      },
      {
        title: "MySQL",
        official: "https://www.prisma.io/docs/orm/overview/databases/mysql",
        lessonSlug: "doc-mysql-sqlite",
      },
    ],
  },
  {
    title: "工程与生态",
    items: [
      {
        title: "Query optimization",
        official:
          "https://www.prisma.io/docs/orm/prisma-client/queries/query-optimization-performance",
        lessonSlug: "performance",
      },
      {
        title: "Testing",
        official: "https://www.prisma.io/docs/orm/prisma-client/testing",
        lessonSlug: "testing",
      },
      {
        title: "Next.js help",
        official: "https://www.prisma.io/docs/orm/more/help-and-troubleshooting/nextjs-help",
        lessonSlug: "with-nextjs",
      },
      {
        title: "Accelerate",
        official: "https://www.prisma.io/docs/accelerate/getting-started",
        lessonSlug: "prisma-accelerate",
      },
    ],
  },
];

export function getDocsCoverage() {
  const items = DOC_SECTIONS.flatMap((s) => s.items);
  const linked = items.filter((i) => i.lessonSlug).length;
  const total = items.length;
  return {
    total,
    linked,
    percent: total ? Math.round((linked / total) * 100) : 0,
  };
}

/** for sync-manifest lessonSlug scan */
export const DOCS_MAP = DOC_SECTIONS.flatMap((s) =>
  s.items.map((it) => ({
    section: s.title,
    title: it.title,
    officialPath: it.official,
    lessonSlug: it.lessonSlug,
    blurb: it.note ?? "",
  })),
);
