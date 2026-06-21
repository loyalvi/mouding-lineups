# 0001 Use Vue Vite JSON For MVP

## Decision

MVP 使用 Vue 3 + Vite + TypeScript，数据先读取前端本地 JSON。

## Reason

当前最大风险是数据结构是否稳定，不是后端能力。静态 JSON 更容易快速验证展示、筛选和字段设计。

## Consequence

- 第一阶段不做后端和数据库。
- 需要为 JSON 数据补基础校验。
- 后续可以迁移到 SQLite，但要保留 JSON 导入导出。
