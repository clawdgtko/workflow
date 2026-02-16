import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
})

api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

export interface Agent {
  id: string
  name: string
  description?: string
  createdAt?: string
}

export interface AgentDetail extends Agent {
  soul: string
  heartbeat: string
}

export const authApi = {
  login: (password: string) => api.post('/auth/login', { password })
}

export const agentsApi = {
  list: () => api.get<Agent[]>('/agents'),
  get: (id: string) => api.get<AgentDetail>(`/agents/${id}`),
  update: (id: string, data: Partial<AgentDetail>) => api.put(`/agents/${id}`, data),
  delete: (id: string) => api.delete(`/agents/${id}`)
}