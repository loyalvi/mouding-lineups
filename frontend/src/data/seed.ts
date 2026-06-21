import creatorsRaw from '../../data/seed/creators.json'
import equipmentRaw from '../../data/seed/dictionaries/equipment.json'
import formationsRaw from '../../data/seed/dictionaries/formations.json'
import generalsRaw from '../../data/seed/dictionaries/generals.json'
import mountsRaw from '../../data/seed/dictionaries/mounts.json'
import strategiesRaw from '../../data/seed/dictionaries/strategies.json'
import tacticsRaw from '../../data/seed/dictionaries/tactics.json'
import groupsRaw from '../../data/seed/lineup-groups.json'
import matchupsRaw from '../../data/seed/matchups.json'
import releasesRaw from '../../data/seed/releases.json'
import seasonsRaw from '../../data/seed/seasons.json'
import sourcesRaw from '../../data/seed/sources.json'
import strongTeamsRaw from '../../data/seed/strong-teams.json'
import teamsRaw from '../../data/seed/teams.json'
import { itemPrimaryName, slotAllEquipmentTerms, slotMountTraits, slotStrategies } from '@/utils/lineup-display'
import type {
  Creator,
  DictionaryEntry,
  DictionaryKind,
  GroupRecord,
  LineupGroup,
  Matchup,
  Release,
  Season,
  Source,
  Team,
  TeamDictionaryRefs,
  TeamRecord,
  UnresolvedTerm,
} from '@/types/lineup'

export const creators = creatorsRaw as Creator[]
export const seasons = seasonsRaw as Season[]
export const sources = sourcesRaw as Source[]
export const releases = releasesRaw as Release[]
export const lineupGroups = groupsRaw as LineupGroup[]
export const teams = [...(teamsRaw as Team[]), ...(strongTeamsRaw as Team[])]
export const matchups = matchupsRaw as Matchup[]

export const dictionaries: Record<DictionaryKind, DictionaryEntry[]> = {
  generals: generalsRaw as DictionaryEntry[],
  tactics: tacticsRaw as DictionaryEntry[],
  formations: formationsRaw as DictionaryEntry[],
  equipment: equipmentRaw as DictionaryEntry[],
  mounts: mountsRaw as DictionaryEntry[],
  strategies: strategiesRaw as DictionaryEntry[],
}

export const dictionaryEntries = Object.values(dictionaries).flat()

const byId = <T extends { id: string }>(items: T[]) => new Map(items.map((item) => [item.id, item]))

const creatorsById = byId(creators)
const seasonsById = byId(seasons)
const sourcesById = byId(sources)
const releasesById = byId(releases)
const groupsById = byId(lineupGroups)

const normalizeTerm = (value: string) => value.trim().toLowerCase()

const dictionaryIndex = new Map<string, DictionaryEntry>()

for (const [kind, entries] of Object.entries(dictionaries) as [DictionaryKind, DictionaryEntry[]][]) {
  for (const entry of entries) {
    for (const name of [entry.name, ...entry.aliases]) {
      dictionaryIndex.set(`${kind}:${entry.seasonId}:${normalizeTerm(name)}`, entry)
    }
  }
}

const requireSeed = <T>(value: T | undefined, message: string): T => {
  if (!value) {
    throw new Error(message)
  }
  return value
}

const resolveDictionaryTerm = (kind: DictionaryKind, seasonId: string, name: string) =>
  dictionaryIndex.get(`${kind}:${seasonId}:${normalizeTerm(name)}`)

const resolveSlotTerms = (team: Team, seasonId: string): { dictionaryRefs: TeamDictionaryRefs; unresolvedTerms: UnresolvedTerm[] } => {
  const unresolvedTerms: UnresolvedTerm[] = []
  const formation = resolveDictionaryTerm('formations', seasonId, team.formation)

  if (!formation) {
    unresolvedTerms.push({ kind: 'formations', name: team.formation, teamId: team.id })
  }

  const slots = team.slots.map((slot) => {
    const general = resolveDictionaryTerm('generals', seasonId, slot.general)

    if (!general) {
      unresolvedTerms.push({ kind: 'generals', name: slot.general, teamId: team.id, slotPosition: slot.position })
    }

    const tactics = slot.tactics.flatMap((item) => {
      const name = itemPrimaryName(item)
      const entry = resolveDictionaryTerm('tactics', seasonId, name)
      if (!entry) {
        unresolvedTerms.push({ kind: 'tactics', name, teamId: team.id, slotPosition: slot.position })
        return []
      }
      return [entry]
    })

    const strategies = slotStrategies(slot).flatMap((item) => {
      const name = itemPrimaryName(item)
      const entry = resolveDictionaryTerm('strategies', seasonId, name)
      if (!entry) {
        unresolvedTerms.push({ kind: 'strategies', name, teamId: team.id, slotPosition: slot.position })
        return []
      }
      return [entry]
    })

    const equipment = slotAllEquipmentTerms(slot).flatMap((item) => {
      const name = itemPrimaryName(item)
      const entry = resolveDictionaryTerm('equipment', seasonId, name)
      if (!entry) {
        unresolvedTerms.push({ kind: 'equipment', name, teamId: team.id, slotPosition: slot.position })
        return []
      }
      return [entry]
    })

    const mounts = slotMountTraits(slot).flatMap((item) => {
      const name = itemPrimaryName(item)
      const entry = resolveDictionaryTerm('mounts', seasonId, name)
      return entry ? [entry] : []
    })

    return {
      position: slot.position,
      general,
      tactics,
      strategies,
      equipment,
      mounts,
    }
  })

  return {
    dictionaryRefs: {
      formation,
      slots,
    },
    unresolvedTerms,
  }
}

export const teamRecords: TeamRecord[] = teams
  .map((team) => {
    const group = requireSeed(groupsById.get(team.groupId), `Missing group ${team.groupId} for team ${team.id}`)
    const release = requireSeed(releasesById.get(group.releaseId), `Missing release ${group.releaseId} for group ${group.id}`)
    const creator = requireSeed(creatorsById.get(release.creatorId), `Missing creator ${release.creatorId} for release ${release.id}`)
    const season = requireSeed(seasonsById.get(release.seasonId), `Missing season ${release.seasonId} for release ${release.id}`)
    const source = sourcesById.get(release.sourceId)
    const { dictionaryRefs, unresolvedTerms } = resolveSlotTerms(team, season.id)

    return {
      ...team,
      group,
      release,
      creator,
      season,
      source,
      dictionaryRefs,
      unresolvedTerms,
    }
  })
  .sort((left, right) => {
    const groupSort = left.group.sortOrder - right.group.sortOrder
    return groupSort === 0 ? left.sortOrder - right.sortOrder : groupSort
  })

export const groupRecords: GroupRecord[] = lineupGroups
  .map((group) => {
    const release = requireSeed(releasesById.get(group.releaseId), `Missing release ${group.releaseId} for group ${group.id}`)
    const creator = requireSeed(creatorsById.get(release.creatorId), `Missing creator ${release.creatorId} for release ${release.id}`)
    const season = requireSeed(seasonsById.get(release.seasonId), `Missing season ${release.seasonId} for release ${release.id}`)
    const source = sourcesById.get(release.sourceId)

    return {
      ...group,
      release,
      creator,
      season,
      source,
      teams: teamRecords.filter((team) => team.groupId === group.id).sort((left, right) => left.sortOrder - right.sortOrder),
    }
  })
  .sort((left, right) => left.sortOrder - right.sortOrder)

export const findTeamById = (id: string) => teamRecords.find((team) => team.id === id)
export const unresolvedDictionaryTerms = teamRecords.flatMap((team) => team.unresolvedTerms)
