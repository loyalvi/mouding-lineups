# Testing

## MVP 测试重点

- JSON 数据能加载。
- 关联 ID 有效。
- 每套阵容有 3 个武将位。
- 筛选和搜索结果正确。
- 桌面和移动端布局不重叠。

当前 `pnpm test` 运行 `scripts/validate-seed-data.mjs`，校验种子数据关系和基础结构。

```powershell
cd frontend
pnpm test
pnpm build
```
