import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Player from '../pages/Player.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/player', component: Player }
]

export const router = createRouter({
  history: createWebHistory(),
  routes
})
