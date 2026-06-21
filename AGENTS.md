# AGENTS.md

本仓库是《三国：谋定天下》阵容库的代码项目。Obsidian 知识库负责需求、想法、路线图和决策，本仓库负责实现、数据结构、开发命令、测试和部署文档。

## 技术方向

- 前端：Vue 3 + Vite + TypeScript
- UI：Element Plus + 自定义高密度阵容卡片
- 状态：Pinia
- 路由：Vue Router
- MVP 数据：`frontend/data/seed/*.json`
- 后续数据运维：Node.js + Express + SQLite + Prisma，只有 JSON 维护变复杂后再引入

## 项目边界

MVP 要做：

- 展示 UP 主、赛季、发布版本、方案组和阵容卡片。
- 支持按 UP、赛季、方案组、武将和战法筛选。
- 保留来源和复核状态。
- 桌面端高密度查表，移动端可阅读和筛选。

MVP 不做：

- 自动爬虫。
- 登录态采集。
- 公开管理后台。
- 复杂数据库。
- 用户投稿。

## 数据规则

- 种子数据放在 `frontend/data/seed/`。
- 不确定字段保留 `needsReview`，不要静默改成确定结论。
- 原始来源、识别方式、采集时间必须可追溯。
- 前端展示时要能暴露“待复核”状态。

## 文档边界

- 产品取舍、长期路线图、复盘：回写 Obsidian 项目页。
- 开发环境、架构、schema、命令、测试、部署：写在本仓库 `docs/`。
- 可复用技术经验：提炼回 Obsidian `Codes/`。

## 验证

前端初始化后，常规验证应包括：

```powershell
cd frontend
pnpm test
pnpm build
```

如果命令尚未配置，不要假装验证通过；先补脚本或在变更说明中写明未运行原因。
