import type { LineupSeedItem, MatchupSummary, StrategySeedItem, Team, TeamSlot } from '@/types/lineup'

export const itemText = (item: LineupSeedItem | StrategySeedItem): string => {
  if (typeof item === 'string') {
    return item
  }

  return item.raw ?? [item.name, ...(item.alternatives ?? [])].join('/')
}

export const itemPrimaryName = (item: LineupSeedItem | StrategySeedItem): string => {
  if (typeof item === 'string') {
    return item
  }

  return item.name
}

export const itemSearchTerms = (item: LineupSeedItem | StrategySeedItem): string[] => {
  if (typeof item === 'string') {
    return [item]
  }

  return [item.name, item.raw ?? '', ...(item.alternatives ?? []), ...(item.needsReview ?? [])].filter(Boolean)
}

export const slotStrategies = (slot: TeamSlot): StrategySeedItem[] => slot.strategies ?? slot.strategy ?? []

export const slotEquipmentAttributes = (slot: TeamSlot): LineupSeedItem[] => slot.equipmentAttributes ?? []

export const slotEquipmentTraits = (slot: TeamSlot): LineupSeedItem[] =>
  slot.equipmentTraits ?? (slot.equipmentAttributes || slot.mountTraits ? [] : slot.equipment ?? [])

export const slotMountTraits = (slot: TeamSlot): LineupSeedItem[] => slot.mountTraits ?? []

export const slotAllEquipmentTerms = (slot: TeamSlot): LineupSeedItem[] => [
  ...slotEquipmentAttributes(slot),
  ...slotEquipmentTraits(slot),
  ...slotMountTraits(slot),
]

export const teamMatchupRaw = (team: Team): string => (typeof team.matchup === 'string' ? team.matchup : team.matchup.raw)

export const teamMatchupSummary = (team: Team): MatchupSummary => {
  if (typeof team.matchup !== 'string') {
    return team.matchup
  }

  return { raw: team.matchup }
}

export const teamSearchTerms = (team: Team): string[] => [
  team.name,
  team.formation,
  team.remark,
  team.bondParts.raw,
  team.bondParts.bondRaw ?? '',
  ...(team.bondParts.parts ?? []).flatMap(itemSearchTerms),
  teamMatchupRaw(team),
  ...(team.tags ?? []),
  team.investmentTier ?? '',
  team.variantNote ?? '',
  ...team.slots.flatMap((slot) => [
    slot.general,
    slot.attributePoints,
    ...slot.tactics.flatMap(itemSearchTerms),
    ...slotStrategies(slot).flatMap(itemSearchTerms),
    ...slotAllEquipmentTerms(slot).flatMap(itemSearchTerms),
  ]),
].filter(Boolean)
