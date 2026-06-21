# Seed Data

## 来源

首批数据来自本地参考图识别，当前来源图保存在仓库内：

```text
docs/line-pic/32ae6ba5d34e466ce68ffa52cab40e11431086347.png
docs/line-pic/c266ae609017ed2ec4cbcd64c50860b5352253308.png
docs/line-pic/fdb0a977d175e7cdba9a9da7d0d20353396559590.png
```

## 当前数量

- creators：3
- seasons：1
- sources：3
- releases：3
- lineup-groups：10
- teams：36
- matchups：0
- dictionaries：303 条占位字典项
  - generals：35
  - tactics：84
  - formations：7
  - equipment：65
  - mounts：18
  - strategies：94

## 文件位置

```text
frontend/data/seed/creators.json
frontend/data/seed/seasons.json
frontend/data/seed/sources.json
frontend/data/seed/releases.json
frontend/data/seed/lineup-groups.json
frontend/data/seed/teams.json
frontend/data/seed/matchups.json
frontend/data/seed/dictionaries/generals.json
frontend/data/seed/dictionaries/tactics.json
frontend/data/seed/dictionaries/formations.json
frontend/data/seed/dictionaries/equipment.json
frontend/data/seed/dictionaries/mounts.json
frontend/data/seed/dictionaries/strategies.json
```

## 注意

这些数据是首批样本，用于验证展示和数据结构，不是最终生产数据。

`teams.json` 同时兼容旧字符串字段和新结构化字段。新增攻略图优先使用结构化字段表达战法、韬略、装备属性、装备词条和坐骑词条；看不清或需要二次确认的内容必须保留 `needsReview`。

字典文件当前由 `teams.json` 自动抽取生成，占位条目只保证能覆盖种子阵容中的原始名称。后续接入 wiki、图鉴或 OCR 校对流程后，再补别名、分类、图标、说明和来源。
