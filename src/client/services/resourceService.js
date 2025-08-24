import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

class ResourceService {
  static async getPlayerResources() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      const response = await axios.get(`${API_URL}/resources/player`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      // Se non ci sono risorse, potrebbe essere un nuovo giocatore
      if (!response.data.data || response.data.data.length === 0) {
        // Inizializza le risorse per il nuovo giocatore
        const initResponse = await axios.post(`${API_URL}/resources/initialize`, {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        return initResponse.data;
      }
      
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero delle risorse:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel recupero delle risorse'
      };
    }
  }

  static async updateResources() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.post(`${API_URL}/resources/update`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'aggiornamento delle risorse:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nell\'aggiornamento delle risorse'
      };
    }
  }
}

export default ResourceService;