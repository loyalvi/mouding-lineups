# Data Model

## 文件

MVP 种子数据位于 `frontend/data/seed/`。

- `creators.json`：UP 主。
- `seasons.json`：赛季。
- `sources.json`：来源记录。
- `releases.json`：一次发布。
- `lineup-groups.json`：发布中的方案组。
- `teams.json`：阵容和武将位。
- `matchups.json`：赛季级结构化克制关系，一期新增。
- `dictionaries/*.json`：赛季化字典，一期新增。

## 关系

```text
Creator -> Release -> LineupGroup -> Team -> TeamSlot
Season  -> Release
Source  -> Release
Season  -> DictionaryEntry
Season  -> Matchup
```

## 核心对象

### Creator

```ts
interface Creator {
  id: string
  name: string
  displayName: string
  platform: string
  profileUrl: string | null
  note?: string
}
```

### LineupGroup

```ts
interface LineupGroup {
  id: string
  releaseId: string
  type: 'coexistence' | 'special-attack' | string
  planName: string
  title: string
  sortOrder: number
  summary?: string
}
```

### Team

```ts
interface Team {
  id: string
  groupId: string
  name: string
  formation: string
  sortOrder: number
  slots: TeamSlot[]
  bondParts: { raw: string }
  matchup: string
  remark: string
  confidence: 'high' | 'medium' | 'low'
  needsReview: string[]
}
```

### TeamSlot

```ts
interface TeamSlot {
  position: number
  general: string
  tactics: string[]
  attributePoints: string
  strategy: string[]
  equipment: string[]
}
```

一期开始支持结构化槽位字段，旧字符串字段可先兼容读取：

```ts
interface TeamSlotV2 {
  position: number
  generalId?: string
  general: string
  tactics: TacticRef[]
  attributePoints: string
  strategies: StrategyRef[]
  equipment: EquipmentRef[]
  mount?: MountRef
}

interface TacticRef {
  id?: string
  name: string
  emphasis?: 'core' | 'preferred' | 'optional'
}

interface StrategyRef {
  id?: string
  name: string
  quality?: 'gold' | 'normal'
}

interface EquipmentRef {
  id?: string
  name: string
  specialSkill?: string
  specialEffect?: string
  emphasis?: 'core' | 'preferred' | 'optional'
}

interface MountRef {
  id?: string
  name: string
  specialSkill?: string
  specialEffect?: string
  emphasis?: 'core' | 'preferred' | 'optional'
}
```

### DictionaryEntry

字典一期优先覆盖武将、战法、阵型、装备、马匹、韬略。字典按赛季维护，用于展示、搜索、OCR 对照和校验。

```ts
interface DictionaryEntry {
  id: string
  seasonId: string
  name: string
  aliases?: string[]
  category?: string
  icon?: string
  note?: string
}
```

### Matchup

```ts
interface Matchup {
  id: string
  seasonId: string
  sourceTeamId: string
  targetTeamId?: string
  targetLabel?: string
  relation: 'advantage' | 'disadvantage' | 'even' | 'depends' | 'needs-review'
  reason: string
  sourceId?: string
  needsReview: string[]
}
```

## 约束

- 每个 Team 必须有 3 个 slots。
- `sortOrder` 用于同组内排序。
- 不确定字段写入 `needsReview`。
- 字典 ID 在同一文件内必须唯一。
- 字典条目必须绑定 `seasonId`，避免跨赛季结论混用。
- 战法、装备、马匹允许标记 `emphasis`，用于前端强调核心配置。
- 装备和马匹拆分 `specialSkill` 与 `specialEffect`。
- 每个武将位韬略固定 3 槽；金色韬略最多 1 个，可以没有。
