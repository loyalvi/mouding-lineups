import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const seedDir = path.join(root, 'data', 'seed')
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(seedDir, name), 'utf8'))
const readDictionary = (name) => readJson(path.join('dictionaries', name))

const seasons = readJson('seasons.json')
const releases = readJson('releases.json')
const groups = readJson('lineup-groups.json')
const teams = [...readJson('teams.json'), ...readJson('strong-teams.json')]
const matchups = readJson('matchups.json')

const dictionaries = {
  generals: readDictionary('generals.json'),
  tactics: readDictionary('tactics.json'),
  formations: readDictionary('formations.json'),
  equipment: readDictionary('equipment.json'),
  mounts: readDictionary('mounts.json'),
  strategies: readDictionary('strategies.json'),
}

const seasonIds = new Set(seasons.map((item) => item.id))
const releaseIds = new Set(releases.map((item) => item.id))
const groupIds = new Set(groups.map((item) => item.id))
const teamIds = new Set(teams.map((item) => item.id))
const releasesById = new Map(releases.map((item) => [item.id, item]))
const groupsById = new Map(groups.map((item) => [item.id, item]))

const errors = []

const normalizeTerm = (value) => String(value).trim().toLowerCase()
const asArray = (value) => (Array.isArray(value) ? value : [])
const isLineupItem = (item) =>
  typeof item === 'string' || (item && typeof item === 'object' && typeof item.name === 'string' && item.name.trim())
const itemName = (item) => (typeof item === 'string' ? item : item.name)
const slotStrategies = (slot) => asArray(slot.strategies ?? slot.strategy)
const slotEquipmentAttributes = (slot) => asArray(slot.equipmentAttributes)
const slotEquipmentTraits = (slot) =>
  asArray(slot.equipmentTraits ?? (slot.equipmentAttributes || slot.mountTraits ? [] : slot.equipment))
const slotMountTraits = (slot) => asArray(slot.mountTraits)
const slotAllEquipmentTerms = (slot) => [
  ...slotEquipmentAttributes(slot),
  ...slotEquipmentTraits(slot),
  ...slotMountTraits(slot),
]

const assertLineupItems = (label, items) => {
  if (!Array.isArray(items)) {
    errors.push(`${label} must be an array`)
    return []
  }

  for (const item of items) {
    if (!isLineupItem(item)) {
      errors.push(`${label} contains an invalid item`)
    }
    if (item && typeof item === 'object' && item.needsReview && !Array.isArray(item.needsReview)) {
      errors.push(`${label} item ${item.name} needsReview must be an array`)
    }
  }

  return items.filter(isLineupItem)
}

const canDeferDictionaryTerm = (team, name) =>
  /^待复核/.test(name) ||
  Array.isArray(team.needsReview) &&
  team.needsReview.some((item) => item.includes(name) || item.includes('字典') || item.includes('待复核') || item.includes('细字段'))

const assertUniqueIds = (label, items) => {
  const ids = new Set()

  for (const item of items) {
    if (!item.id || typeof item.id !== 'string') {
      errors.push(`${label} item must have a string id`)
      continue
    }
    if (ids.has(item.id)) {
      errors.push(`Duplicate id ${item.id} in ${label}`)
    }
    ids.add(item.id)
  }
}

assertUniqueIds('seasons', seasons)
assertUniqueIds('releases', releases)
assertUniqueIds('lineup-groups', groups)
assertUniqueIds('teams', teams)

for (const group of groups) {
  if (!releaseIds.has(group.releaseId)) {
    errors.push(`Unknown releaseId ${group.releaseId} in group ${group.id}`)
  }
}

const dictionaryIndexes = {}

for (const [kind, entries] of Object.entries(dictionaries)) {
  if (!Array.isArray(entries)) {
    errors.push(`Dictionary ${kind} must be an array`)
    continue
  }

  assertUniqueIds(`dictionary ${kind}`, entries)
  const index = new Map()

  for (const entry of entries) {
    if (!seasonIds.has(entry.seasonId)) {
      errors.push(`Unknown seasonId ${entry.seasonId} in dictionary ${kind} entry ${entry.id}`)
    }
    if (!entry.name || typeof entry.name !== 'string') {
      errors.push(`Dictionary ${kind} entry ${entry.id} must have a string name`)
      continue
    }
    if (!Array.isArray(entry.aliases)) {
      errors.push(`Dictionary ${kind} entry ${entry.id} aliases must be an array`)
    }

    const names = [entry.name, ...(Array.isArray(entry.aliases) ? entry.aliases : [])]
    for (const name of names) {
      const key = `${entry.seasonId}:${normalizeTerm(name)}`
      if (index.has(key)) {
        errors.push(`Duplicate dictionary name/alias ${name} for season ${entry.seasonId} in ${kind}`)
      }
      index.set(key, entry)
    }
  }

  dictionaryIndexes[kind] = index
}

const hasDictionaryTerm = (kind, seasonId, name) => dictionaryIndexes[kind]?.has(`${seasonId}:${normalizeTerm(name)}`)

for (const team of teams) {
  if (!groupIds.has(team.groupId)) {
    errors.push(`Unknown groupId ${team.groupId} in team ${team.id}`)
  }

  const group = groupsById.get(team.groupId)
  const release = group ? releasesById.get(group.releaseId) : undefined
  const seasonId = release?.seasonId

  if (!seasonId) {
    errors.push(`Cannot resolve seasonId for team ${team.id}`)
  }

  if (!Array.isArray(team.slots) || team.slots.length !== 3) {
    errors.push(`Team ${team.id} must have exactly 3 slots`)
  }
  if (!Array.isArray(team.needsReview)) {
    errors.push(`Team ${team.id} needsReview must be an array`)
  }
  if (team.tags && !Array.isArray(team.tags)) {
    errors.push(`Team ${team.id} tags must be an array`)
  }
  if (!team.bondParts || typeof team.bondParts.raw !== 'string') {
    errors.push(`Team ${team.id} bondParts.raw must be a string`)
  }
  if (!(typeof team.matchup === 'string' || (team.matchup && typeof team.matchup.raw === 'string'))) {
    errors.push(`Team ${team.id} matchup must be a string or an object with raw`)
  }

  if (seasonId && !hasDictionaryTerm('formations', seasonId, team.formation)) {
    errors.push(`Team ${team.id} formation ${team.formation} is missing from formations dictionary`)
  }

  for (const slot of team.slots ?? []) {
    if (seasonId && !hasDictionaryTerm('generals', seasonId, slot.general)) {
      errors.push(`Team ${team.id} slot ${slot.position} general ${slot.general} is missing from generals dictionary`)
    }

    const tactics = assertLineupItems(`Team ${team.id} slot ${slot.position} tactics`, slot.tactics)
    const strategies = assertLineupItems(`Team ${team.id} slot ${slot.position} strategies`, slotStrategies(slot))
    const equipmentAttributes = assertLineupItems(
      `Team ${team.id} slot ${slot.position} equipmentAttributes`,
      slotEquipmentAttributes(slot),
    )
    const equipmentTraits = assertLineupItems(`Team ${team.id} slot ${slot.position} equipmentTraits`, slotEquipmentTraits(slot))
    const mountTraits = assertLineupItems(`Team ${team.id} slot ${slot.position} mountTraits`, slotMountTraits(slot))

    if (strategies.length !== 3) {
      errors.push(`Team ${team.id} slot ${slot.position} must have exactly 3 strategy slots`)
    }

    for (const tactic of tactics) {
      const name = itemName(tactic)
      if (seasonId && !hasDictionaryTerm('tactics', seasonId, name) && !canDeferDictionaryTerm(team, name)) {
        errors.push(`Team ${team.id} slot ${slot.position} tactic ${name} is missing from tactics dictionary`)
      }
    }

    for (const strategy of strategies) {
      const name = itemName(strategy)
      if (seasonId && !hasDictionaryTerm('strategies', seasonId, name) && !canDeferDictionaryTerm(team, name)) {
        errors.push(`Team ${team.id} slot ${slot.position} strategy ${name} is missing from strategies dictionary`)
      }
    }

    for (const equipment of [...equipmentAttributes, ...equipmentTraits]) {
      const name = itemName(equipment)
      if (seasonId && !hasDictionaryTerm('equipment', seasonId, name) && !canDeferDictionaryTerm(team, name)) {
        errors.push(`Team ${team.id} slot ${slot.position} equipment ${name} is missing from equipment dictionary`)
      }
    }

    for (const mount of mountTraits) {
      const name = itemName(mount)
      if (seasonId && !hasDictionaryTerm('mounts', seasonId, name) && !canDeferDictionaryTerm(team, name)) {
        errors.push(`Team ${team.id} slot ${slot.position} mount ${name} is missing from mounts dictionary`)
      }
    }
  }
}

if (!Array.isArray(matchups)) {
  errors.push('matchups.json must be an array')
} else {
  assertUniqueIds('matchups', matchups)

  for (const matchup of matchups) {
    if (!seasonIds.has(matchup.seasonId)) {
      errors.push(`Unknown seasonId ${matchup.seasonId} in matchup ${matchup.id}`)
    }
    if (!teamIds.has(matchup.sourceTeamId)) {
      errors.push(`Unknown sourceTeamId ${matchup.sourceTeamId} in matchup ${matchup.id}`)
    }
    if (matchup.targetTeamId && !teamIds.has(matchup.targetTeamId)) {
      errors.push(`Unknown targetTeamId ${matchup.targetTeamId} in matchup ${matchup.id}`)
    }
    if (!Array.isArray(matchup.needsReview)) {
      errors.push(`Matchup ${matchup.id} needsReview must be an array`)
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}

const dictionaryCount = Object.values(dictionaries).reduce((sum, entries) => sum + entries.length, 0)
console.log(`Seed data OK: ${groups.length} groups, ${teams.length} teams, ${dictionaryCount} dictionary entries, ${matchups.length} matchups`)
