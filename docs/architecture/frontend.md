# Frontend Plan

## 推荐技术栈

- Vue 3
- Vite
- TypeScript
- Element Plus
- Pinia
- Vue Router
- pnpm

## 页面

- `/`：最新阵容总览。
- `/creator/:id`：UP 主阵容页。
- `/release/:id`：某次发布详情。
- `/team/:id`：阵容详情。

## 目录

前端工程位于 `frontend/`，MVP 数据位于 `frontend/data/seed/`。

## UI 原则

- 高密度信息展示。
- 桌面端使用顶部默认折叠筛选区 + 全宽高密度卡片列表。
- 移动端使用顶部筛选区 + 单列卡片，后续可改为抽屉。
- 待复核字段要明显，但不能干扰查表。
