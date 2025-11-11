class UserService {
  constructor() {
    this.baseURL = 'http://localhost:3000/api'
  }

  async getUserProfile() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nel caricamento del profilo')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore getUserProfile:', error)
      throw error
    }
  }

  async updateProfile(profileData) {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      })

      if (!response.ok) {
        throw new Error('Errore nell\'aggiornamento del profilo')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore updateProfile:', error)
      throw error
    }
  }

  async changePassword(passwordData) {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/change-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(passwordData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Errore nel cambio password')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore changePassword:', error)
      throw error
    }
  }

  async getUserStats() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/stats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nel caricamento delle statistiche')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore getUserStats:', error)
      throw error
    }
  }

  async getUserAchievements() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/achievements`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nel caricamento degli achievement')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore getUserAchievements:', error)
      throw error
    }
  }

  async getUserHistory() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/history`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nel caricamento della cronologia')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore getUserHistory:', error)
      throw error
    }
  }

  async deleteAccount() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nell\'eliminazione dell\'account')
      }

      return await response.json()
    } catch (error) {
      console.error('Errore deleteAccount:', error)
      throw error
    }
  }

  async exportUserData() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/user/export`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nell\'esportazione dei dati')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = 'user_data.json'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      return { success: true, message: 'Dati esportati con successo' }
    } catch (error) {
      console.error('Errore exportUserData:', error)
      throw error
    }
  }
}

export default new UserService()