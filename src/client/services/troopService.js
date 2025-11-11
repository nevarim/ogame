import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

class TroopService {
  static async getAvailableTroops() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.get(`${API_URL}/troops/available`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero delle truppe disponibili:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel recupero delle truppe disponibili'
      };
    }
  }

  static async getPlayerTroops() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.get(`${API_URL}/troops/player`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero delle truppe del giocatore:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel recupero delle truppe del giocatore'
      };
    }
  }

  static async trainTroops(troopId, quantity) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.post(`${API_URL}/troops/train`, {
        troop_id: troopId,
        quantity: quantity
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nell\'addestramento truppe:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nell\'addestramento truppe'
      };
    }
  }

  static async getTrainingQueue() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.get(`${API_URL}/troop-training-queue`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero della coda di addestramento:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel recupero della coda di addestramento'
      };
    }
  }

  static async cancelTraining(trainingId, quantity) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.delete(`${API_URL}/troop-training-queue/${trainingId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        data: { quantity }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nella cancellazione dell\'addestramento:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nella cancellazione dell\'addestramento'
      };
    }
  }
}

export default TroopService;