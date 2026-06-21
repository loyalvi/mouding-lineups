# JSON Schema Notes

正式 JSON Schema 后续按 `frontend/data/seed/*.json` 补齐。

首版至少校验：

- JSON 可解析。
- ID 唯一。
- `releaseId`、`groupId` 引用存在。
- 每个 team 有 3 个 slots。
- `needsReview` 是数组。

一期新增校验：

- 字典 JSON 可解析，ID 唯一。
- 字典条目 `seasonId` 引用存在。
- 阵容里的武将、战法优先能命中字典；未命中时必须进入 `needsReview` 或保留原始文本。
- `TeamSlot` 兼容旧字段，也支持结构化字段：
  - `tactics`：战法列表，元素可以是字符串或 `{ name, alternatives, raw, emphasis, needsReview }`。
  - `strategies` / `strategy`：韬略固定 3 个槽位，元素可以是字符串或带 `quality` 的对象。
  - `equipmentAttributes`：装备属性，例如智力统率、武力先攻。
  - `equipmentTraits`：装备词条，例如先御铁壁、风华灵光。
  - `mountTraits`：坐骑词条，例如游龙、穿云照影。
- `matchup` 兼容旧字符串，也支持 `{ raw, advantages, disadvantages, notes }`。
- `matchups.json` 的 `seasonId`、`sourceTeamId`、`targetTeamId` 引用有效。
