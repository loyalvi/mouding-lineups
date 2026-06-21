<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { useLineupStore } from '@/stores/lineups'
import {
  itemText,
  slotEquipmentAttributes,
  slotEquipmentTraits,
  slotMountTraits,
  slotStrategies,
  teamMatchupRaw,
} from '@/utils/lineup-display'

const route = useRoute()
const store = useLineupStore()

const team = computed(() => {
  const id = route.params.id
  return typeof id === 'string' ? store.findTeamById(id) : undefined
})

const backRoute = computed(() => ({ name: team.value?.group.type === 'strong-team' ? 'strong-teams' : 'teams' }))
const detailContext = computed(() => (team.value?.group.type === 'strong-team' ? team.value.release.title : team.value?.group.title))
</script>

<template>
  <main class="detail-shell">
    <RouterLink class="back-link" :to="backRoute">
      <el-icon><ArrowLeft /></el-icon>
      返回列表
    </RouterLink>

    <el-empty v-if="!team" description="未找到阵容" />

    <article v-else class="detail-page">
      <header class="detail-hero">
        <div>
          <p>{{ detailContext }} / {{ team.formation }}</p>
          <h1>{{ team.name }}</h1>
        </div>
      </header>

      <section class="detail-section">
        <h2>武将位</h2>
        <div class="slot-grid slot-grid--detail">
          <section v-for="slot in team.slots" :key="slot.position" class="slot-panel">
            <div class="slot-panel__top">
              <span class="slot-panel__position">{{ slot.position }}</span>
              <strong>{{ slot.general }}</strong>
            </div>
            <div class="slot-panel__row">
              <span>战法</span>
              <p>{{ slot.tactics.map(itemText).join(' / ') }}</p>
            </div>
            <div class="slot-panel__row">
              <span>加点</span>
              <p>{{ slot.attributePoints }}</p>
            </div>
            <div class="slot-panel__row">
              <span>韬略</span>
              <p>{{ slotStrategies(slot).map(itemText).join(' / ') }}</p>
            </div>
            <div class="slot-panel__row">
              <span>装备属性</span>
              <p>{{ slotEquipmentAttributes(slot).map(itemText).join(' / ') || '待补' }}</p>
            </div>
            <div class="slot-panel__row">
              <span>装备词条</span>
              <p>{{ slotEquipmentTraits(slot).map(itemText).join(' / ') || '待补' }}</p>
            </div>
            <div class="slot-panel__row">
              <span>坐骑词条</span>
              <p>{{ slotMountTraits(slot).map(itemText).join(' / ') || '待补' }}</p>
            </div>
          </section>
        </div>
      </section>

      <section class="detail-grid">
        <div class="detail-section">
          <h2>缘分部件</h2>
          <p>{{ team.bondParts.raw }}</p>
        </div>
        <div class="detail-section">
          <h2>对抗关系</h2>
          <p>{{ teamMatchupRaw(team) }}</p>
        </div>
        <div class="detail-section">
          <h2>备注</h2>
          <p>{{ team.remark }}</p>
        </div>
        <div class="detail-section">
          <h2>来源</h2>
          <dl class="source-list">
            <div>
              <dt>UP</dt>
              <dd>{{ team.creator.displayName }}</dd>
            </div>
            <div>
              <dt>赛季</dt>
              <dd>{{ team.season.name }}</dd>
            </div>
            <div>
              <dt>采集</dt>
              <dd>{{ team.release.collectedAt }}</dd>
            </div>
            <div>
              <dt>识别</dt>
              <dd>{{ team.source?.extractionMethod ?? 'unknown' }}</dd>
            </div>
            <div>
              <dt>图片</dt>
              <dd>{{ team.source?.imagePath ?? '待补' }}</dd>
            </div>
            <div v-if="team.source?.sourceUrl">
              <dt>视频</dt>
              <dd>
                <a :href="team.source.sourceUrl" target="_blank" rel="noopener noreferrer">视频页</a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section v-if="team.needsReview.length > 0" class="detail-section review-section">
        <h2>待复核</h2>
        <ul>
          <li v-for="item in team.needsReview" :key="item">{{ item }}</li>
        </ul>
      </section>
    </article>
  </main>
</template>
