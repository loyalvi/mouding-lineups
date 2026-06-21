<script setup lang="ts">
import { Expand, Fold, Refresh, Search } from '@element-plus/icons-vue'
import { computed, ref, watch, type CSSProperties } from 'vue'
import { useRoute } from 'vue-router'

import TeamCard from '@/components/TeamCard.vue'
import { useLineupStore } from '@/stores/lineups'

const route = useRoute()
const store = useLineupStore()
const isFilterCollapsed = ref(true)

interface GroupTone {
  bg: string
  card: string
  border: string
  accent: string
}

const fallbackGroupTone: GroupTone = { bg: '#f0f7f4', card: '#fbfefd', border: '#9bc9b7', accent: '#23735f' }
const groupPalette: GroupTone[] = [
  fallbackGroupTone,
  { bg: '#f6f3fb', card: '#fdfcff', border: '#b9aad6', accent: '#66519a' },
  { bg: '#fff6ea', card: '#fffdf8', border: '#ddb16d', accent: '#9a6200' },
  { bg: '#edf6fb', card: '#fbfdff', border: '#94c5dd', accent: '#26708d' },
  { bg: '#f8f0f2', card: '#fffafb', border: '#d9a5b0', accent: '#9a4354' },
]

const hashId = (value: string) => Array.from(value).reduce((total, char) => total + char.charCodeAt(0), 0)
const groupStyle = (groupId: string): CSSProperties => {
  const tone = groupPalette[hashId(groupId) % groupPalette.length] ?? fallbackGroupTone

  return {
    '--group-bg': tone.bg,
    '--group-card': tone.card,
    '--group-border': tone.border,
    '--group-accent': tone.accent,
  } as CSSProperties
}

const creatorAvatarText = (displayName: string) => displayName.trim().slice(0, 1) || 'UP'
const formatUpdateDate = (raw: string | null) => raw?.replace(/-/g, '.') ?? '待补'

watch(
  () => [route.name, route.params.id],
  () => {
    if (route.name === 'creator' && typeof route.params.id === 'string') {
      store.filters.creatorId = route.params.id
      store.filters.releaseId = 'all'
      store.filters.groupId = 'all'
      return
    }

    if (route.name === 'release' && typeof route.params.id === 'string') {
      store.filters.releaseId = route.params.id
      store.filters.groupId = 'all'
      return
    }

    if (route.name === 'teams') {
      store.filters.creatorId = 'all'
      store.filters.releaseId = 'all'
    }
  },
  { immediate: true },
)

const summary = computed(() => ({
  groups: store.filteredGroups.length,
  teams: store.filteredTeams.length,
  reviewTeams: store.filteredTeams.filter((team) => team.needsReview.length > 0).length,
}))
</script>

<template>
  <main class="app-shell">
    <section class="filter-panel" :class="{ 'filter-panel--collapsed': isFilterCollapsed }" aria-label="阵容筛选">
      <div v-if="isFilterCollapsed" class="filter-summary">
        <div class="filter-summary__title">
          <el-button :icon="Expand" circle aria-label="展开筛选" @click="isFilterCollapsed = false" />
          <div>
            <span>三国：谋定天下</span>
            <strong>共存队伍</strong>
          </div>
        </div>

        <div class="filter-summary__metrics">
          <div class="filter-summary__metric">
            <strong>{{ summary.teams }}</strong>
            <span>阵容</span>
          </div>
          <div class="filter-summary__metric">
            <strong>{{ summary.groups }}</strong>
            <span>方案</span>
          </div>
          <div class="filter-summary__metric">
            <strong>{{ summary.reviewTeams }}</strong>
            <span>待核</span>
          </div>
        </div>
      </div>

      <template v-else>
        <div class="brand-block">
          <div>
            <span>三国：谋定天下</span>
            <h1>共存队伍</h1>
          </div>
          <el-button :icon="Fold" circle aria-label="收起筛选" @click="isFilterCollapsed = true" />
        </div>

        <div class="filter-stack">
          <label>
            <span>UP 主</span>
            <el-select v-model="store.filters.creatorId" size="large">
              <el-option label="全部 UP" value="all" />
              <el-option v-for="creator in store.creators" :key="creator.id" :label="creator.displayName" :value="creator.id" />
            </el-select>
          </label>

          <label>
            <span>赛季</span>
            <el-select v-model="store.filters.seasonId" size="large">
              <el-option label="全部赛季" value="all" />
              <el-option v-for="season in store.seasons" :key="season.id" :label="season.name" :value="season.id" />
            </el-select>
          </label>

          <label>
            <span>发布版本</span>
            <el-select v-model="store.filters.releaseId" size="large">
              <el-option label="全部版本" value="all" />
              <el-option v-for="release in store.releases" :key="release.id" :label="release.title" :value="release.id" />
            </el-select>
          </label>

          <label>
            <span>方案组</span>
            <el-select v-model="store.filters.groupId" size="large">
              <el-option label="全部方案组" value="all" />
              <el-option v-for="group in store.commonGroupRecords" :key="group.id" :label="group.title" :value="group.id" />
            </el-select>
          </label>

          <label>
            <span>武将 / 战法</span>
            <el-input v-model="store.filters.keyword" :prefix-icon="Search" size="large" clearable placeholder="输入名称搜索" />
          </label>

          <div class="filter-row">
            <span>仅待复核</span>
            <el-switch v-model="store.filters.reviewOnly" />
          </div>

          <el-button :icon="Refresh" plain @click="store.resetFilters">重置</el-button>
        </div>
      </template>
    </section>

    <section class="content-panel">
      <header class="overview-bar">
        <div>
          <p>三国：谋定天下</p>
          <h2>共存队伍总览</h2>
        </div>
        <dl>
          <div>
            <dt>方案组</dt>
            <dd>{{ summary.groups }}</dd>
          </div>
          <div>
            <dt>阵容</dt>
            <dd>{{ summary.teams }}</dd>
          </div>
          <div>
            <dt>待复核</dt>
            <dd>{{ summary.reviewTeams }}</dd>
          </div>
        </dl>
      </header>

      <el-empty v-if="store.filteredGroups.length === 0" description="没有匹配的阵容" />

      <section v-for="group in store.filteredGroups" :key="group.id" class="group-section" :style="groupStyle(group.id)">
        <header class="group-section__header">
          <div class="group-section__title">
            <div class="group-section__avatar" aria-hidden="true">{{ creatorAvatarText(group.creator.displayName) }}</div>
            <div class="group-section__heading">
              <h2>{{ group.title }}</h2>
              <div class="group-section__meta">
                <span>{{ group.creator.displayName }}</span>
                <span>更新 {{ formatUpdateDate(group.release.collectedAt) }}</span>
                <a v-if="group.source?.sourceUrl" class="group-section__source-link" :href="group.source.sourceUrl" target="_blank" rel="noopener noreferrer">
                  视频页
                </a>
              </div>
            </div>
          </div>
          <p>{{ group.summary }}</p>
        </header>

        <div class="team-list">
          <TeamCard v-for="team in group.teams" :key="team.id" :team="team" />
        </div>
      </section>
    </section>
  </main>
</template>
