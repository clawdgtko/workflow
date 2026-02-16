<template>
  <div class="dashboard">
    <header>
      <h1>🦞 Agent Dashboard</h1>
      <button @click="logout" class="logout-btn">Déconnexion</button>
    </header>
    
    <main>
      <div class="actions">
        <router-link to="/agent/new" class="btn-primary">
          + Nouvel Agent
        </router-link>
      </div>
      
      <div v-if="loading" class="loading">Chargement...</div>
      
      <div v-else-if="agents.length === 0" class="empty">
        Aucun agent configuré. Créez votre premier agent !
      </div>
      
      <div v-else class="agents-grid">
        <div
          v-for="agent in agents"
          :key="agent.id"
          class="agent-card"
          @click="editAgent(agent.id)"
        >
          <h3>{{ agent.name }}</h3>
          <p v-if="agent.description">{{ agent.description }}</p>
          <span class="date" v-if="agent.createdAt">
            Créé le {{ formatDate(agent.createdAt) }}
          </span>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { agentsApi, type Agent } from '../api/client'

const agents = ref<Agent[]>([])
const loading = ref(true)
const router = useRouter()
const auth = useAuthStore()

const loadAgents = async () => {
  try {
    const { data } = await agentsApi.list()
    agents.value = data
  } catch {
    console.error('Erreur chargement agents')
  } finally {
    loading.value = false
  }
}

const editAgent = (id: string) => {
  router.push(`/agent/${id}`)
}

const logout = () => {
  auth.logout()
  router.push('/login')
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR')
}

onMounted(loadAgents)
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f5f5f5;
}

header {
  background: #1a1a2e;
  color: white;
  padding: 20px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

header h1 {
  margin: 0;
}

.logout-btn {
  background: transparent;
  color: white;
  border: 1px solid rgba(255,255,255,0.3);
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
}

.logout-btn:hover {
  background: rgba(255,255,255,0.1);
}

main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
}

.actions {
  margin-bottom: 30px;
}

.btn-primary {
  display: inline-block;
  background: #667eea;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 500;
}

.btn-primary:hover {
  background: #5568d3;
}

.agents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.agent-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.agent-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.agent-card h3 {
  margin: 0 0 8px 0;
  color: #1a1a2e;
}

.agent-card p {
  color: #666;
  margin: 0 0 12px 0;
}

.agent-card .date {
  font-size: 12px;
  color: #999;
}

.loading, .empty {
  text-align: center;
  padding: 60px;
  color: #666;
}
</style>