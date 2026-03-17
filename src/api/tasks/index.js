import { baseCrud } from '@/api/baseCrud.js'
import { apiClient } from '@/api/client.js'

// Extends the base CRUD with project-specific endpoints
export const taskApi = {
  ...baseCrud('tasks'),

  // ==================== PROJECTS ====================

  // Returns all projects grouped by category with statistics
  async getAllProjects() {
    const response = await apiClient.get('/projects')
    return response.data
  },

  // Returns all tasks for a specific project within a category
  async getProjectTasks(categoryKey, projectName) {
    const response = await apiClient.get(
      `/categories/${categoryKey}/projects/${encodeURIComponent(projectName)}/tasks`
    )
    return response.data
  },

  // Returns unique project names for the authenticated user
  async getProjects() {
    const response = await apiClient.get('/tasks/projects')
    return response.data
  }
}
