# Migration Plan

## 当前

使用 `frontend/data/seed/*.json` 静态读取。

## 触发迁移到 SQLite 的条件

- JSON 手工编辑频繁出错。
- 需要表单录入。
- 需要自动补全武将、战法、装备。
- 需要复杂筛选或冲突检测。
- 需要多设备同时维护。

## 迁移原则

- 先保留 JSON 导入导出。
- SQLite schema 从现有 JSON 字段推导。
- 不在第一版引入用户系统。
