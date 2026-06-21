export interface Creator {
  id: string
  name: string
  displayName: string
  platform: string
  profileUrl: string | null
  note?: string
}

export interface Season {
  id: string
  game: string
  season: string
  phase: string
  name: string
  note1: string
  note2: string
}

export interface Source {
  id: string
  creatorId: string
  type: string
  title: string
  sourceUrl: string | null
  imagePath: string | null
  capturedAt: string
  extractionMethod: string
  note: string
}

export interface Release {
  id: string
  creatorId: string
  seasonId: string
  sourceId: string
  versionLabel: string
  publishedAt: string | null
  collectedAt: string
  title: string
  summary: string
}

export interface LineupGroup {
  id: string
  releaseId: string
  type: 'coexistence' | 'special-attack' | string
  planName: string
  title: string
  sortOrder: number
  summary?: string
}

export type LineupItemEmphasis = 'core' | 'preferred' | 'optional'

export interface LineupTextItem {
  name: string
  alternatives?: string[]
  emphasis?: LineupItemEmphasis
  raw?: string
  needsReview?: string[]
}

export interface StrategyItem extends LineupTextItem {
  quality?: 'gold' | 'normal' | 'unknown'
}

export interface MatchupSummary {
  raw: string
  advantages?: string[]
  disadvantages?: string[]
  notes?: string[]
}

export interface BondParts {
  raw: string
  bondRaw?: string
  parts?: LineupTextItem[]
}

export type LineupSeedItem = string | LineupTextItem
export type StrategySeedItem = string | StrategyItem

export interface TeamSlot {
  position: number
  general: string
  tactics: LineupSeedItem[]
  attributePoints: string
  strategy?: StrategySeedItem[]
  strategies?: StrategySeedItem[]
  equipment?: LineupSeedItem[]
  equipmentAttributes?: LineupSeedItem[]
  equipmentTraits?: LineupSeedItem[]
  mountTraits?: LineupSeedItem[]
}

export type DictionaryKind = 'generals' | 'tactics' | 'formations' | 'equipment' | 'mounts' | 'strategies'

export interface DictionaryEntry {
  id: string
  seasonId: string
  name: string
  aliases: string[]
  category: string
  icon: string | null
  note?: string
}

export interface Matchup {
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

export type Confidence = 'high' | 'medium' | 'low'

export interface Team {
  id: string
  groupId: string
  name: string
  formation: string
  sortOrder: number
  slots: TeamSlot[]
  bondParts: BondParts
  matchup: string | MatchupSummary
  remark: string
  confidence: Confidence
  tags?: string[]
  investmentTier?: 'high-red' | 'mid-red' | 'low-red' | 'civilian' | 'lazy' | 'special' | string
  variantNote?: string
  needsReview: string[]
}

export interface TeamSlotDictionaryRefs {
  position: number
  general: DictionaryEntry | undefined
  tactics: DictionaryEntry[]
  strategies: DictionaryEntry[]
  equipment: DictionaryEntry[]
  mounts: DictionaryEntry[]
}

export interface TeamDictionaryRefs {
  formation: DictionaryEntry | undefined
  slots: TeamSlotDictionaryRefs[]
}

export interface UnresolvedTerm {
  kind: DictionaryKind
  name: string
  teamId: string
  slotPosition?: number
}

export interface TeamRecord extends Team {
  group: LineupGroup
  release: Release
  creator: Creator
  season: Season
  source: Source | undefined
  dictionaryRefs: TeamDictionaryRefs
  unresolvedTerms: UnresolvedTerm[]
}

export interface GroupRecord extends LineupGroup {
  release: Release
  creator: Creator
  season: Season
  source: Source | undefined
  teams: TeamRecord[]
}
