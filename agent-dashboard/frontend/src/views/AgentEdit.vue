<template>
  <div class="agent-edit">
    <header>
      <router-link to="/" class="back">← Retour</router-link>
      <h1>{{ isNew ? 'Nouvel Agent' : 'Modifier Agent' }}</h1>
      <button v-if="!isNew" @click="deleteAgent" class="btn-danger">
        Supprimer
      </button>
    </header>
    
    <form @submit.prevent="saveAgent">
      <div class="form-section">
        <h2>Informations</h2>
        <input
          v-model="form.id"
          placeholder="ID de l'agent (ex: gustave)"
          :disabled="!isNew"
          required
        />
        <input
          v-model="form.name"
          placeholder="Nom affiché (ex: Gustave Leclaw)"
          required
        />
        <input
          v-model="form.description"
          placeholder="Description (optionnel)"
        />
      </div>
      
      <div class="form-section">
        <h2>SOUL.md (Personnalité)</h2>
        <textarea
          v-model="form.soul"
          placeholder="# SOUL.md - Qui je suis..."
          rows="15"
        />
      </div>
      
      <div class="form-section">
        <h2>HEARTBEAT.md (Tâches)</h2>
        <textarea
          v-model="form.heartbeat"
          placeholder="# HEARTBEAT.md - Tâches automatiques..."
          rows="10"
        />
      </div>
      
      <div class="actions">
        <button type="submit" :disabled="saving" class="btn-primary">
          {{ saving ? 'Sauvegarde...' : 'Sauvegarder' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { agentsApi, type AgentDetail } from '../api/client'

const route = useRoute()
const router = useRouter()
const isNew = route.path === '/agent/new'
const saving = ref(false)

const form = ref<AgentDetail>({
  id: '',
  name: '',
  description: '',
  soul: '',
  heartbeat: ''
})

const loadAgent = async () => {
  if (isNew) return
  
  try {
    const { data } = await agentsApi.get(route.params.id as string)
    form.value = data
  } catch {
    alert('Erreur chargement agent')
    router.push('/')
  }
}

const saveAgent = async () => {
  saving.value = true
  
  try {
    await agentsApi.update(form.value.id, {
      meta: {
        id: form.value.id,
        name: form.value.name,
        description: form.value.description,
        createdAt: isNew ? new Date().toISOString() : undefined
      },
      soul: form.value.soul,
      heartbeat: form.value.heartbeat
    })
    router.push('/')
  } catch {
    alert('Erreur sauvegarde')
  } finally {
    saving.value = false
  }
}

const deleteAgent = async () => {
  if (!confirm('Supprimer cet agent ?')) return
  
  try {
    await agentsApi.delete(form.value.id)
    router.push('/')
  } catch {
    alert('Erreur suppression')
  }
}

onMounted(loadAgent)
</script>

<style scoped>
.agent-edit {
  min-height: 100vh;
  background: #f5f5f5;
}

header {
  background: #1a1a2e;
  color: white;
  padding: 20px 40px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.back {
  color: white;
  text-decoration: none;
}

header h1 {
  margin: 0;
  flex: 1;
}

.btn-danger {
  background: #c41e3a;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
}

form {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px;
}

.form-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.form-section h2 {
  margin: 0 0 16px 0;
  color: #1a1a2e;
}

input, textarea {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-family: monospace;
  font-size: 14px;
}

textarea {
  resize: vertical;
  min-height: 200px;
}

.actions {
  display: flex;
  justify-content: flex-end;
}

.btn-primary {
  background: #667eea;
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.btn-primary:hover:not(:disabled) {
  background: #5568d3;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>