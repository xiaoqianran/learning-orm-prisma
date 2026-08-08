# Prisma ORM 实战学习

交互式中文 Prisma 教程：课程 + 测验 + 进度 + Schema 实验台 + 模拟工坊。

**在线访问：** [https://xiaoqianran.github.io/learning-orm-prisma/](https://xiaoqianran.github.io/learning-orm-prisma/)  
**仓库：** [https://github.com/xiaoqianran/learning-orm-prisma](https://github.com/xiaoqianran/learning-orm-prisma)

结构参考：[learning-vue3](https://github.com/xiaoqianran/learning-vue3)

---

## 这是什么

面向想系统学习 **Prisma ORM**（Schema · Client · Migrate）的同学。内容以「读一点、动手一点、测一点」组织。

你可以：

- 按路径学完主修课程（讲解 + 对应源码 + 交互 Demo + 小测验）
- 在 **Schema 台** 里草稿 `schema.prisma` 并解析 model
- 在 **工坊** 里闯关：migrate → seed → CRUD → 关系查询 → 事务
- 用 **速查表 / 文档地图 / 学习中心 / 错题本 / 结业证明** 跟进度

> 说明：本站用 React + TanStack Start 承载教学内容；Demo 与工坊为浏览器内模拟，帮助建立 API 心智模型。真实项目请安装 `@prisma/client` 并连接数据库。

---

## 功能一览

| 模块 | 路径 | 说明 |
|------|------|------|
| 课程 | `/lesson/:slug` | 正文、源码、交互 Demo、测验、笔记 |
| 首页大纲 | `/` | 搜索、路径筛选、进度 |
| Schema 台 | `/playground` | 写 schema 看模型结构 |
| 工坊 | `/studio` | 模拟 Prisma 工作流闯关 |
| 文档地图 | `/docs` | 对照 prisma.io/docs |
| 速查表 | `/cheatsheet` | 一页 API / CLI |
| 学习中心 | `/hub` | 打卡、收藏、进度 |
| 练习场 / 错题本 | `/lab` `/mistakes` | 刷题与错题 |
| 结业证明 | `/certificate` | 主修掌握后解锁 |

---

## 学习路径

| 路径 | 你学到什么 |
|------|------------|
| **基础** | 安装、Schema、类型、CRUD、Client 生命周期 |
| **模型关系** | 1-1 / 1-n / m-n / 自关联 |
| **查询精进** | where、select/include、分页、嵌套写、事务、Raw |
| **迁移与运维** | migrate dev/deploy、seed、introspection、Studio |
| **工程化** | Express/Next、测试、性能、部署清单 |
| **进阶模式** | 软删除、Extensions、错误码、面试串讲 |
| **官方对齐** | 对照官网的知识卡片（可选） |

---

## 本地运行

环境：Node 22+ 推荐。

```bash
git clone https://github.com/xiaoqianran/learning-orm-prisma.git
cd learning-orm-prisma
npm install
npm run dev
```

构建：

```bash
npm run build
# GitHub Pages：
npm run build:pages
```

---

## 部署（GitHub Pages）

本仓库通过 **GitHub Actions** 自动部署到 Pages：

- Workflow：`.github/workflows/deploy-pages.yml`
- 触发：推送到 `main` 或手动 `workflow_dispatch`
- Pages 源：**GitHub Actions**
- 站点：https://xiaoqianran.github.io/learning-orm-prisma/

---

## 技术栈

React 19 · TypeScript · Vite · TanStack Start/Router · Tailwind v4 · Zustand · Catppuccin 主题
