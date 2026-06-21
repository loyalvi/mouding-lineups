<script setup lang="ts">
import { DataAnalysis, Trophy } from '@element-plus/icons-vue'
import type { Component } from 'vue'
import { RouterLink, useRoute, type RouteLocationRaw } from 'vue-router'

interface NavItem {
  label: string
  to: RouteLocationRaw
  icon: Component
  routeNames: string[]
}

const route = useRoute()

const navItems: NavItem[] = [
  {
    label: '共存队伍',
    to: { name: 'teams' },
    icon: DataAnalysis,
    routeNames: ['teams', 'creator', 'release', 'team'],
  },
  {
    label: '强队页面',
    to: { name: 'strong-teams' },
    icon: Trophy,
    routeNames: ['strong-teams'],
  },
]

const isActive = (routeNames: string[]) => routeNames.includes(String(route.name ?? ''))
</script>

<template>
  <header class="app-top-nav">
    <RouterLink class="app-top-nav__brand" :to="{ name: 'teams' }" aria-label="返回共存队伍">
      <span class="app-top-nav__mark" aria-hidden="true">谋</span>
      <span>谋定阵容库</span>
    </RouterLink>

    <nav class="app-top-nav__links" aria-label="主导航">
      <RouterLink
        v-for="item in navItems"
        :key="item.label"
        class="app-top-nav__link"
        :class="{ 'app-top-nav__link--active': isActive(item.routeNames) }"
        :to="item.to"
        :aria-current="isActive(item.routeNames) ? 'page' : undefined"
      >
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>
  </header>
</template>
