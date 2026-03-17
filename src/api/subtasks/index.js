import {apiClient} from '@/api/client.js'

export const subTaskApi = {
  async getAll(taskId) {
    const response = await apiClient.get(`/tasks/${taskId}/subtasks`)
    return response.data
  },

  async create(taskId, subtask) {
    const response = await apiClient.post(`/tasks/${taskId}/subtasks`, subtask)
    return response.data
  },

  async update(id, subtask) {
    const response = await apiClient.put(`/subtasks/${id}`, subtask)
    return response.data
  },

  async delete(id) {
    const response = await apiClient.delete(`/subtasks/${id}`)
    return response.data
  }
}
