import { apiClient } from '@/api/client.js'

export const userApi = {
  async getAll() {
    const response = await apiClient.get('/users')
    return response.data
  },

  async getConversations() {
    const response = await apiClient.get('/users/conversations')
    return response.data
  }
}
