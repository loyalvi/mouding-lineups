import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: { name: 'teams' },
    },
    {
      path: '/teams',
      name: 'teams',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/creator/:id',
      name: 'creator',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/release/:id',
      name: 'release',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/team/:id',
      name: 'team',
      component: () => import('@/views/TeamDetailView.vue'),
    },
    {
      path: '/strong-teams',
      name: 'strong-teams',
      component: () => import('@/views/StrongTeamsView.vue'),
    },
  ],
})
