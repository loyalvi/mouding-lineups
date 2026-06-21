import { computed, reactive } from 'vue'
import { defineStore } from 'pinia'

import { creators, findTeamById, groupRecords, releases, seasons, teamRecords } from '@/data/seed'
import type { GroupRecord, TeamRecord } from '@/types/lineup'
import { teamSearchTerms } from '@/utils/lineup-display'

export type FilterValue = string | 'all'

export interface LineupFilters {
  creatorId: FilterValue
  seasonId: FilterValue
  releaseId: FilterValue
  groupId: FilterValue
  keyword: string
  reviewOnly: boolean
}

export interface FilteredGroup extends GroupRecord {
  teams: TeamRecord[]
}

const defaultFilters = (): LineupFilters => ({
  creatorId: 'all',
  seasonId: 'all',
  releaseId: 'all',
  groupId: 'all',
  keyword: '',
  reviewOnly: false,
})

const normalize = (value: string) => value.trim().toLowerCase()

const teamMatchesKeyword = (team: TeamRecord, keyword: string) => {
  const query = normalize(keyword)
  if (!query) {
    return true
  }

  const searchable = [
    ...teamSearchTerms(team),
    team.dictionaryRefs.formation?.name ?? '',
    team.dictionaryRefs.formation?.aliases.join(' ') ?? '',
    team.group.title,
    team.group.planName,
    team.creator.displayName,
    team.season.name,
    ...team.dictionaryRefs.slots.flatMap((slot) => [
      slot.general?.name ?? '',
      slot.general?.aliases.join(' ') ?? '',
      ...slot.tactics.flatMap((item) => [item.name, ...item.aliases]),
      ...slot.strategies.flatMap((item) => [item.name, ...item.aliases]),
      ...slot.equipment.flatMap((item) => [item.name, ...item.aliases]),
      ...slot.mounts.flatMap((item) => [item.name, ...item.aliases]),
    ]),
  ]

  return searchable.some((item) => normalize(item).includes(query))
}

export const useLineupStore = defineStore('lineups', () => {
  const filters = reactive<LineupFilters>(defaultFilters())

  const filteredTeams = computed(() =>
    teamRecords.filter((team) => {
      if (filters.creatorId !== 'all' && team.release.creatorId !== filters.creatorId) {
        return false
      }
      if (filters.seasonId !== 'all' && team.release.seasonId !== filters.seasonId) {
        return false
      }
      if (filters.releaseId !== 'all' && team.release.id !== filters.releaseId) {
        return false
      }
      if (filters.groupId !== 'all' && team.groupId !== filters.groupId) {
        return false
      }
      if (filters.reviewOnly && team.needsReview.length === 0) {
        return false
      }
      return teamMatchesKeyword(team, filters.keyword)
    }),
  )

  const filteredGroups = computed<FilteredGroup[]>(() => {
    const visibleIds = new Set(filteredTeams.value.map((team) => team.id))

    return groupRecords
      .map((group) => ({
        ...group,
        teams: group.teams.filter((team) => visibleIds.has(team.id)),
      }))
      .filter((group) => group.teams.length > 0)
  })

  const totalReviewTeams = computed(() => teamRecords.filter((team) => team.needsReview.length > 0).length)

  const resetFilters = () => {
    Object.assign(filters, defaultFilters())
  }

  return {
    creators,
    seasons,
    releases,
    groupRecords,
    teamRecords,
    filters,
    filteredGroups,
    filteredTeams,
    totalReviewTeams,
    findTeamById,
    resetFilters,
  }
})
