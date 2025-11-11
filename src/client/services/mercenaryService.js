import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

class MercenaryService {
  static async getAvailableMercenaryTroops() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.get(`${API_URL}/mercenary-troops/available`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero dei mercenari disponibili:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel recupero dei mercenari disponibili'
      };
    }
  }

  static async getPlayerMercenaryTroops() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.get(`${API_URL}/mercenary-troops/player`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero dei mercenari del giocatore:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel recupero dei mercenari del giocatore'
      };
    }
  }

  static async recruitMercenaryTroops(mercenaryTroopId, quantity) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.post(`${API_URL}/mercenary-troops/recruit`, {
        mercenaryTroopId: mercenaryTroopId,
        quantity: quantity
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nel reclutamento mercenari:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nel reclutamento mercenari'
      };
    }
  }

  static async canRecruitMercenaryTroop(mercenaryTroopId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { success: false, error: 'Token non fornito' };
      }
      
      const response = await axios.get(`${API_URL}/mercenary-troops/can-recruit/${mercenaryTroopId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Errore nella verifica del reclutamento mercenari:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Errore nella verifica del reclutamento mercenari'
      };
    }
  }
}

export default MercenaryService;