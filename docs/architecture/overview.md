# Architecture Overview

## MVP 架构

```text
frontend/data/seed/*.json -> 前端加载 -> Pinia store -> 筛选 / 搜索 -> 阵容列表和详情页
```

## 模块

- data loader：加载并校验前端种子 JSON。
- lineup store：管理筛选条件、方案组和阵容列表。
- search：按武将、战法、队伍名搜索。
- components：高密度阵容卡片、筛选栏、详情面板。
- review hints：展示待复核字段。

## 后续演进

当 JSON 手工维护成本升高后，再加入：

```text
SQLite -> REST API -> 前端管理页
```
