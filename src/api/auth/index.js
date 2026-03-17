import { apiClient } from '../client.js'

export const authApi = {

  // ==================== AUTHENTICATION ====================

  async register(credentials) {
    const response = await apiClient.post('/register', credentials, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  async login(credentials) {
    const response = await apiClient.post('/login', credentials)
    return response.data
  },

  async logout() {
    const response = await apiClient.post('/logout')
    return response.data
  },

  // ==================== PROFILE ====================

  // Returns the currently authenticated user
  async getUser() {
    const response = await apiClient.get('/user')
    return response.data
  },

  // Supports multipart/form-data for profile image upload
  async updateProfile(data) {
    const response = await apiClient.post('/user/update', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  async deleteProfileImage() {
    const response = await apiClient.delete('/user/image')
    return response.data
  },

  // ==================== TWO FACTOR AUTHENTICATION ====================

  async enable2FA() {
    const response = await apiClient.post('/user/two-factor')
    return response.data
  },

  async disable2FA() {
    const response = await apiClient.delete('/user/two-factor')
    return response.data
  },

  async get2FAQrCode() {
    const response = await apiClient.get('/user/two-factor-qr-code')
    return response.data
  },

  async getRecoveryCodes() {
    const response = await apiClient.get('/user/two-factor-recovery-codes')
    return response.data
  },

  async regenerateRecoveryCodes() {
    const response = await apiClient.post('/user/two-factor-recovery-codes')
    return response.data
  }
}
