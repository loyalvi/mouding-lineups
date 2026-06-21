<script setup lang="ts">
import { Expand, Fold, Refresh, Search } from '@element-plus/icons-vue'
import { computed, ref, watch, type CSSProperties } from 'vue'
import { useRoute } from 'vue-router'

import TeamCard from '@/components/TeamCard.vue'
import { useLineupStore } from '@/stores/lineups'

const route = useRoute()
const store = useLineupStore()
const isFilterCollapsed = ref(true)
const sourceImageUrl = '/line-pic/strong-teams-s15-chibi-route-7.png'

const strongTeamStyle: CSSProperties = {
  '--group-bg': '#eef7f6',
  '--group-card': '#fbfefd',
  '--group-border': '#94c7c4',
  '--group-accent': '#0d5c63',
} as CSSProperties

const creatorAvatarText = (displayName: string) => displayName.trim().slice(0, 1) || 'UP'
const formatUpdateDate = (raw: string | null | undefined) => raw?.replace(/-/g, '.') ?? '待补'

const summary = computed(() => ({
  teams: store.filteredStrongTeams.length,
  reviewTeams: store.filteredStrongTeams.filter((team) => team.needsReview.length > 0).length,
  sources: new Set(store.filteredStrongTeams.map((team) => team.source?.id).filter(Boolean)).size,
}))

const primaryTeam = computed(() => store.strongTeamRecords[0])
const primaryCreator = computed(() => primaryTeam.value?.creator)
const primaryRelease = computed(() => primaryTeam.value?.release)
const primarySource = computed(() => primaryTeam.value?.source)

const resetStrongFilters = () => {
  store.resetFilters()
  store.filters.groupId = 'all'
}

watch(
  () => route.name,
  () => {
    if (route.name === 'strong-teams') {
      store.filters.creatorId = 'all'
      store.filters.releaseId = 'all'
      store.filters.groupId = 'all'
    }
  },
  { immediate: true },
)
</script>

<template>
  <main class="app-shell">
    <section class="filter-panel" :class="{ 'filter-panel--collapsed': isFilterCollapsed }" aria-label="强队筛选">
      <div v-if="isFilterCollapsed" class="filter-summary">
        <div class="filter-summary__title">
          <el-button :icon="Expand" circle aria-label="展开筛选" @click="isFilterCollapsed = false" />
          <div>
            <span>三国：谋定天下</span>
            <strong>强队页面</strong>
          </div>
        </div>

        <div class="filter-summary__metrics">
          <div class="filter-summary__metric">
            <strong>{{ summary.teams }}</strong>
            <span>阵容</span>
          </div>
          <div class="filter-summary__metric">
            <strong>{{ summary.reviewTeams }}</strong>
            <span>待核</span>
          </div>
          <div class="filter-summary__metric">
            <strong>{{ summary.sources }}</strong>
            <span>来源</span>
          </div>
        </div>
      </div>

      <template v-else>
        <div class="brand-block">
          <div>
            <span>三国：谋定天下</span>
            <h1>强队页面</h1>
          </div>
          <el-button :icon="Fold" circle aria-label="收起筛选" @click="isFilterCollapsed = true" />
        </div>

        <div class="filter-stack">
          <label>
            <span>UP 主</span>
            <el-select v-model="store.filters.creatorId" size="large">
              <el-option label="全部 UP" value="all" />
              <el-option v-for="creator in store.strongCreators" :key="creator.id" :label="creator.displayName" :value="creator.id" />
            </el-select>
          </label>

          <label>
            <span>赛季</span>
            <el-select v-model="store.filters.seasonId" size="large">
              <el-option label="全部赛季" value="all" />
              <el-option v-for="season in store.strongSeasons" :key="season.id" :label="season.name" :value="season.id" />
            </el-select>
          </label>

          <label>
            <span>发布版本</span>
            <el-select v-model="store.filters.releaseId" size="large">
              <el-option label="全部版本" value="all" />
              <el-option v-for="release in store.strongReleases" :key="release.id" :label="release.title" :value="release.id" />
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

          <el-button :icon="Refresh" plain @click="resetStrongFilters">重置</el-button>
        </div>
      </template>
    </section>

    <section class="content-panel">
      <header class="overview-bar">
        <div>
          <p>三国：谋定天下 / S15 赤壁惊涛</p>
          <h2>强队总览</h2>
          <div v-if="primaryCreator && primaryRelease" class="strong-overview__meta">
            <div class="strong-overview__avatar" aria-hidden="true">{{ creatorAvatarText(primaryCreator.displayName) }}</div>
            <span>{{ primaryCreator.displayName }}</span>
            <span>更新 {{ formatUpdateDate(primaryRelease.collectedAt) }}</span>
            <a :href="sourceImageUrl" target="_blank" rel="noopener noreferrer">原图</a>
            <a v-if="primarySource?.sourceUrl" :href="primarySource.sourceUrl" target="_blank" rel="noopener noreferrer">视频页</a>
          </div>
        </div>
        <dl>
          <div>
            <dt>阵容</dt>
            <dd>{{ summary.teams }}</dd>
          </div>
          <div>
            <dt>待复核</dt>
            <dd>{{ summary.reviewTeams }}</dd>
          </div>
          <div>
            <dt>来源</dt>
            <dd>{{ summary.sources }}</dd>
          </div>
        </dl>
      </header>

      <el-empty v-if="store.filteredStrongTeams.length === 0" description="没有匹配的强队" />

      <div v-else class="team-list strong-team-list" :style="strongTeamStyle">
        <TeamCard v-for="team in store.filteredStrongTeams" :key="team.id" :team="team" />
      </div>
    </section>
  </main>
</template>
