const API_BASE_URL = 'http://localhost:3001/api';

class AdminService {
  constructor() {
    this.baseURL = `${API_BASE_URL}/admin`;
  }

  async getGameStats() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Errore nel recupero delle statistiche');
    }
    
    return response.json();
  }

  async getAllPlayers() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/players`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Errore nel recupero dei giocatori');
    }
    
    return response.json();
  }

  async updatePlayerAdmin(playerId, isAdmin) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/players/${playerId}/admin`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ is_admin: isAdmin })
    });
    
    if (!response.ok) {
      throw new Error('Errore nell\'aggiornamento dello stato admin');
    }
    
    return response.json();
  }

  async generateTroopImage(troopId, prompt) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/generate-image/troop/${troopId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt })
    });
    
    if (!response.ok) {
      throw new Error('Errore nella generazione dell\'immagine');
    }
    
    return response.json();
  }

  async generateBeastImage(beastId, prompt) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/generate-image/beast/${beastId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt })
    });
    
    if (!response.ok) {
      throw new Error('Errore nella generazione dell\'immagine');
    }
    
    return response.json();
  }

  async getGameConfig() {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/config`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Errore nel recupero della configurazione');
    }
    
    return response.json();
  }

  async updateRaceConfig(raceId, config) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/config/race/${raceId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(config)
    });
    
    if (!response.ok) {
      throw new Error('Errore nell\'aggiornamento della configurazione razza');
    }
    
    return response.json();
  }

  async updateBuildingConfig(buildingId, config) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/config/building/${buildingId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(config)
    });
    
    if (!response.ok) {
      throw new Error('Errore nell\'aggiornamento della configurazione edificio');
    }
    
    return response.json();
  }

  async updateTroopConfig(troopId, config) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${this.baseURL}/config/troop/${troopId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(config)
    });
    
    if (!response.ok) {
      throw new Error('Errore nell\'aggiornamento della configurazione truppa');
    }
    
    return response.json();
  }
}

export default new AdminService();