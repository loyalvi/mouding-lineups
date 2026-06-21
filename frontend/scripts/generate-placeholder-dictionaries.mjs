import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const seedDir = path.join(root, 'data', 'seed')
const dictionariesDir = path.join(seedDir, 'dictionaries')

const readJson = (name) => JSON.parse(fs.readFileSync(path.join(seedDir, name), 'utf8'))

const releases = readJson('releases.json')
const groups = readJson('lineup-groups.json')
const teams = [...readJson('teams.json'), ...readJson('strong-teams.json')]

const releasesById = new Map(releases.map((item) => [item.id, item]))
const groupsById = new Map(groups.map((item) => [item.id, item]))

const NOTE = '从首批阵容 seed 自动抽取的占位条目，待图鉴数据补全。'

const hash = (value) => crypto.createHash('sha1').update(value).digest('hex').slice(0, 8)
const entryId = (seasonId, kind, name) => `${seasonId}-${kind}-${hash(`${seasonId}:${kind}:${name}`)}`
const asArray = (value) => (Array.isArray(value) ? value : [])
const itemName = (item) => (typeof item === 'string' ? item : item?.name)
const slotStrategies = (slot) => asArray(slot.strategies ?? slot.strategy)
const slotEquipmentAttributes = (slot) => asArray(slot.equipmentAttributes)
const slotEquipmentTraits = (slot) =>
  asArray(slot.equipmentTraits ?? (slot.equipmentAttributes || slot.mountTraits ? [] : slot.equipment))
const slotMountTraits = (slot) => asArray(slot.mountTraits)

const createEntry = ({ seasonId, kind, name, category }) => ({
  id: entryId(seasonId, kind, name),
  seasonId,
  name,
  aliases: [],
  category,
  icon: null,
  note: NOTE,
})

const addName = (bucket, seasonId, name) => {
  if (!name || typeof name !== 'string') {
    return
  }

  if (/^待复核/.test(name.trim())) {
    return
  }

  if (!bucket.has(seasonId)) {
    bucket.set(seasonId, new Set())
  }

  bucket.get(seasonId).add(name.trim())
}

const buckets = {
  generals: new Map(),
  tactics: new Map(),
  formations: new Map(),
  equipment: new Map(),
  mounts: new Map(),
  strategies: new Map(),
}

for (const team of teams) {
  const group = groupsById.get(team.groupId)
  const release = group ? releasesById.get(group.releaseId) : undefined
  const seasonId = release?.seasonId

  if (!seasonId) {
    throw new Error(`Cannot resolve seasonId for team ${team.id}`)
  }

  addName(buckets.formations, seasonId, team.formation)

  for (const slot of team.slots ?? []) {
    addName(buckets.generals, seasonId, slot.general)
    for (const tactic of slot.tactics ?? []) addName(buckets.tactics, seasonId, itemName(tactic))
    for (const strategy of slotStrategies(slot)) addName(buckets.strategies, seasonId, itemName(strategy))
    for (const equipment of [...slotEquipmentAttributes(slot), ...slotEquipmentTraits(slot)]) {
      addName(buckets.equipment, seasonId, itemName(equipment))
      const name = itemName(equipment)
      if (/[马]|游龙|腾霄|疾驰/.test(name)) {
        addName(buckets.mounts, seasonId, name)
      }
    }
    for (const mount of slotMountTraits(slot)) addName(buckets.mounts, seasonId, itemName(mount))
  }
}

const dictionarySpecs = [
  ['generals', 'general', 'placeholder'],
  ['tactics', 'tactic', 'placeholder'],
  ['formations', 'formation', 'formation'],
  ['equipment', 'equipment', 'raw-equipment'],
  ['mounts', 'mount', 'raw-mount'],
  ['strategies', 'strategy', 'placeholder'],
]

fs.mkdirSync(dictionariesDir, { recursive: true })

for (const [fileBase, kind, category] of dictionarySpecs) {
  const entries = []
  const bySeason = buckets[fileBase]

  for (const [seasonId, names] of bySeason.entries()) {
    for (const name of names) {
      entries.push(createEntry({ seasonId, kind, name, category }))
    }
  }

  entries.sort((left, right) => left.seasonId.localeCompare(right.seasonId) || left.name.localeCompare(right.name, 'zh-Hans-CN'))

  fs.writeFileSync(path.join(dictionariesDir, `${fileBase}.json`), `${JSON.stringify(entries, null, 2)}\n`, 'utf8')
  console.log(`${fileBase}.json: ${entries.length} entries`)
}
