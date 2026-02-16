import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'
import Login from './views/Login.vue'
import Dashboard from './views/Dashboard.vue'
import AgentEdit from './views/AgentEdit.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: Login, meta: { public: true } },
    { path: '/', name: 'dashboard', component: Dashboard },
    { path: '/agent/:id', name: 'agent-edit', component: AgentEdit },
    { path: '/agent/new', name: 'agent-new', component: AgentEdit }
  ]
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  
  if (!to.meta.public && !auth.token) {
    next('/login')
  } else if (to.path === '/login' && auth.token) {
    next('/')
  } else {
    next()
  }
})

export default router