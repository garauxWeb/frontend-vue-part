import { apiClient } from './client.js'

/**
 * Generic CRUD factory for any API resource.
 * Usage: const taskApi = { ...baseCrud('tasks'), ...customMethods }
 */
export const baseCrud = (resource) => ({

  // Returns all records, with optional query params (filters, pagination)
  async getAll(params = {}) {
    const response = await apiClient.get(`/${resource}`, { params })
    return response.data
  },

  // Returns a single record by ID
  async getById(id) {
    const response = await apiClient.get(`/${resource}/${id}`)
    return response.data
  },

  // Creates a new record
  async create(data) {
    const response = await apiClient.post(`/${resource}`, data)
    return response.data
  },

  // Updates an existing record by ID
  async update(id, data) {
    const response = await apiClient.put(`/${resource}/${id}`, data)
    return response.data
  },

  // Deletes a record by ID
  async delete(id) {
    await apiClient.delete(`/${resource}/${id}`)
  }
})
