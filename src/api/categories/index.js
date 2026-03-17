import { apiClient } from '../client.js'

export const categoryApi = {
  async getAll() {
    const response = await apiClient.get('/categories')
    return response.data
  }
}
