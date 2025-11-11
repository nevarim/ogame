import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

class ResearchService {
  // Ottiene tutte le ricerche disponibili per la razza del giocatore
  static async getAvailableResearches() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.get(`${API_URL}/research/available`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero delle ricerche disponibili:', error);
      throw error;
    }
  }

  // Ottiene le ricerche del giocatore con i loro livelli
  static async getPlayerResearches() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.get(`${API_URL}/research/player`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero delle ricerche del giocatore:', error);
      throw error;
    }
  }

  // Ottiene il progresso della ricerca attuale
  static async getResearchProgress() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.get(`${API_URL}/research/progress`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero del progresso della ricerca:', error);
      throw error;
    }
  }

  // Inizia una nuova ricerca
  static async startResearch(researchId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.post(`${API_URL}/research/start`, { researchId }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'avvio della ricerca:', error);
      throw error;
    }
  }

  // Completa una ricerca
  static async completeResearch(researchId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.post(`${API_URL}/research/complete`, { researchId }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel completamento della ricerca:', error);
      throw error;
    }
  }

  // Cancella una ricerca in corso
  static async cancelResearch(researchId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.post(`${API_URL}/research/cancel`, { researchId }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nella cancellazione della ricerca:', error);
      throw error;
    }
  }

  // Verifica se una ricerca può essere avviata
  static async canStartResearch(researchId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.get(`${API_URL}/research/can-start/${researchId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nella verifica dei prerequisiti:', error);
      throw error;
    }
  }

  // Ottiene l'albero delle dipendenze per una ricerca
  static async getResearchDependencies(researchId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token non fornito');
      }
      
      const response = await axios.get(`${API_URL}/research/dependencies/${researchId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero delle dipendenze:', error);
      throw error;
    }
  }
}

export default ResearchService;