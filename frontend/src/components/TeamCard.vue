<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import type { TeamRecord } from '@/types/lineup'
import {
  itemText,
  slotEquipmentAttributes,
  slotEquipmentTraits,
  slotMountTraits,
  slotStrategies,
  teamMatchupSummary,
} from '@/utils/lineup-display'

const props = defineProps<{
  team: TeamRecord
}>()

interface MatchupColumns {
  advantage: string[]
  disadvantage: string[]
}

const positivePattern = /(大优|小优|优势|优)/
const negativePattern = /(被.+克制|大劣|小劣|劣)/

const splitMatchup = (raw: string): MatchupColumns => {
  const columns: MatchupColumns = {
    advantage: [],
    disadvantage: [],
  }
  let lastBucket: keyof MatchupColumns = 'advantage'

  raw
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      line
        .split(/[，,；;]/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .forEach((chunk) => {
          if (negativePattern.test(chunk)) {
            columns.disadvantage.push(chunk.replace(/^被(.+)克制$/, '$1'))
            lastBucket = 'disadvantage'
            return
          }

          if (positivePattern.test(chunk)) {
            columns.advantage.push(chunk)
            lastBucket = 'advantage'
            return
          }

          columns[lastBucket].push(chunk)
        })
    })

  return columns
}

const matchupColumns = computed(() => {
  const summary = teamMatchupSummary(props.team)

  if (summary.advantages?.length || summary.disadvantages?.length) {
    return {
      advantage: summary.advantages ?? [],
      disadvantage: summary.disadvantages ?? [],
    }
  }

  return splitMatchup(summary.raw)
})
</script>

<template>
  <article class="team-card">
    <header class="team-card__header">
      <h3>{{ team.name }}</h3>
    </header>

    <div class="lineup-table" role="table" :aria-label="`${team.name} 阵容表`">
      <div class="lineup-table__row lineup-table__row--formation" role="row">
        <div class="lineup-table__label" role="rowheader">阵型</div>
        <div class="lineup-table__cell lineup-table__cell--full" role="cell">{{ team.formation }}</div>
      </div>

      <div class="lineup-table__row lineup-table__row--generals" role="row">
        <div class="lineup-table__label" role="rowheader">武将</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell lineup-table__general" role="cell">
          <span class="lineup-table__position">{{ slot.position }}</span>
          <strong>{{ slot.general }}</strong>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--tactics" role="row">
        <div class="lineup-table__label" role="rowheader">战法</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell" role="cell">
          <span v-for="tactic in slot.tactics" :key="itemText(tactic)" class="lineup-table__line">{{ itemText(tactic) }}</span>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--points" role="row">
        <div class="lineup-table__label" role="rowheader">加点</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell" role="cell">{{ slot.attributePoints }}</div>
      </div>

      <div class="lineup-table__row lineup-table__row--strategy" role="row">
        <div class="lineup-table__label" role="rowheader">韬略</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell" role="cell">
          <span v-for="strategy in slotStrategies(slot)" :key="itemText(strategy)" class="lineup-table__line">{{ itemText(strategy) }}</span>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--equipment-attributes" role="row">
        <div class="lineup-table__label" role="rowheader">装备<br />属性</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell" role="cell">
          <span v-for="equipment in slotEquipmentAttributes(slot)" :key="itemText(equipment)" class="lineup-table__line">
            {{ itemText(equipment) }}
          </span>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--equipment-traits" role="row">
        <div class="lineup-table__label" role="rowheader">装备<br />词条</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell" role="cell">
          <span v-for="equipment in slotEquipmentTraits(slot)" :key="itemText(equipment)" class="lineup-table__line">
            {{ itemText(equipment) }}
          </span>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--mount-traits" role="row">
        <div class="lineup-table__label" role="rowheader">坐骑<br />词条</div>
        <div v-for="slot in team.slots" :key="slot.position" class="lineup-table__cell" role="cell">
          <span v-for="mount in slotMountTraits(slot)" :key="itemText(mount)" class="lineup-table__line">{{ itemText(mount) }}</span>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--full lineup-table__row--bond" role="row">
        <div class="lineup-table__label" role="rowheader">缘分<br />部件</div>
        <div class="lineup-table__cell lineup-table__cell--full" role="cell">{{ team.bondParts.raw }}</div>
      </div>

      <div class="lineup-table__row lineup-table__row--full lineup-table__row--matchup" role="row">
        <div class="lineup-table__label" role="rowheader">对抗<br />关系</div>
        <div class="lineup-table__cell lineup-table__cell--full lineup-table__cell--matchup" role="cell">
          <div class="lineup-matchup">
            <section class="lineup-matchup__column" aria-label="克制">
              <strong class="lineup-matchup__heading">克制</strong>
              <span v-if="matchupColumns.advantage.length === 0" class="lineup-matchup__empty">待补</span>
              <template v-else>
                <span v-for="(item, index) in matchupColumns.advantage" :key="`${item}-${index}`" class="lineup-matchup__item">
                  {{ item }}
                </span>
              </template>
            </section>
            <section class="lineup-matchup__column" aria-label="被克制">
              <strong class="lineup-matchup__heading">被克制</strong>
              <span v-if="matchupColumns.disadvantage.length === 0" class="lineup-matchup__empty">待补</span>
              <template v-else>
                <span v-for="(item, index) in matchupColumns.disadvantage" :key="`${item}-${index}`" class="lineup-matchup__item">
                  {{ item }}
                </span>
              </template>
            </section>
          </div>
        </div>
      </div>

      <div class="lineup-table__row lineup-table__row--full lineup-table__row--remark" role="row">
        <div class="lineup-table__label" role="rowheader">备注</div>
        <div class="lineup-table__cell lineup-table__cell--full" role="cell">{{ team.remark }}</div>
      </div>
    </div>

    <footer class="team-card__footer">
      <span v-if="team.needsReview.length > 0" class="review-inline">待核 {{ team.needsReview.length }} 项</span>
      <span v-else></span>
      <RouterLink :to="{ name: 'team', params: { id: team.id } }">详情</RouterLink>
    </footer>
  </article>
</template>
