import { apiClient } from '../client.js'

export const subcategoryApi = {

  // Returns active subcategories, optionally filtered by category_id
  async getAll(categoryId) {
    const params = categoryId ? { category_id: categoryId } : {}
    const response = await apiClient.get('/subcategories', { params })
    return response.data
  },

  // Returns archived subcategories
  async getArchived() {
    const response = await apiClient.get('/subcategories/archived')
    return response.data
  },

  // Returns a single subcategory by ID
  async getById(id) {
    const response = await apiClient.get(`/subcategories/${id}`)
    return response.data
  },

  // Creates a new subcategory
  async create(data) {
    const response = await apiClient.post('/subcategories', data)
    return response.data
  },

  // Updates an existing subcategory by ID
  async update(id, data) {
    const response = await apiClient.put(`/subcategories/${id}`, data)
    return response.data
  },

  // Archives a subcategory (soft delete)
  async archive(id) {
    const response = await apiClient.patch(`/subcategories/${id}/archive`)
    return response.data
  },

  // Restores a previously archived subcategory
  async restore(id) {
    const response = await apiClient.patch(`/subcategories/${id}/restore`)
    return response.data
  },

  // Permanently deletes a subcategory and all its associated tasks
  async delete(id) {
    const response = await apiClient.delete(`/subcategories/${id}`)
    return response.data
  }
}
