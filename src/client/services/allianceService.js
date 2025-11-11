import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

class AllianceService {
  // Ottenere tutte le alleanze
  async getAlliances(page = 1, limit = 10, search = '') {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/alliances`, {
        params: { page, limit, search },
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero alleanze:', error);
      throw error;
    }
  }

  // Ottenere dettagli di un'alleanza specifica
  async getAllianceDetails(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/alliances/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero dettagli alleanza:', error);
      throw error;
    }
  }

  // Creare una nuova alleanza
  async createAlliance(allianceData) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances`, allianceData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nella creazione alleanza:', error);
      throw error;
    }
  }

  // Inviare un invito
  async sendInvitation(allianceId, playerId, message = '') {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/invite`, {
        allianceId,
        playerId,
        message
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'invio invito:', error);
      throw error;
    }
  }

  // Rispondere a un invito
  async respondToInvitation(invitationId, response) {
    try {
      const token = localStorage.getItem('token');
      const result = await axios.post(`${API_URL}/alliances/respond-invitation`, {
        invitationId,
        response
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return result.data;
    } catch (error) {
      console.error('Errore nella risposta invito:', error);
      throw error;
    }
  }

  // Ottenere inviti del giocatore
  async getPlayerInvitations() {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/alliances/invitations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero inviti:', error);
      throw error;
    }
  }

  // Lasciare l'alleanza
  async leaveAlliance() {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/leave`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'uscita dall\'alleanza:', error);
      throw error;
    }
  }

  // Fare domanda per entrare in un'alleanza
  async applyToAlliance(allianceId, message = '') {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/apply`, {
        allianceId,
        message
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'invio domanda:', error);
      throw error;
    }
  }

  // Ottenere domande del giocatore
  async getPlayerApplications(status = 'pending') {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/alliances/applications`, {
        params: { status },
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel recupero domande:', error);
      throw error;
    }
  }

  // Recensire una domanda (per leader/officer)
  async reviewApplication(applicationId, decision) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/review-application`, {
        applicationId,
        decision
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nella recensione domanda:', error);
      throw error;
    }
  }

  // Espellere un membro
  async kickMember(memberId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/kick`, {
        memberId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'espulsione membro:', error);
      throw error;
    }
  }

  // Promuovere un membro
  async promoteMember(memberId, newRole) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/promote`, {
        memberId,
        newRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nella promozione membro:', error);
      throw error;
    }
  }

  // Retrocedere un membro
  async demoteMember(memberId, newRole) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/demote`, {
        memberId,
        newRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nella retrocessione membro:', error);
      throw error;
    }
  }

  // Aggiornare permessi membro
  async updateMemberPermissions(memberId, permissions) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/update-permissions`, {
        memberId,
        permissions
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'aggiornamento permessi:', error);
      throw error;
    }
  }

  // Aggiornare impostazioni alleanza
  async updateAllianceSettings(allianceId, settings) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API_URL}/alliances/${allianceId}/settings`, settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nell\'aggiornamento impostazioni:', error);
      throw error;
    }
  }

  // Sciogliere l'alleanza
  async disbandAlliance(allianceId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_URL}/alliances/${allianceId}/disband`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nello scioglimento alleanza:', error);
      throw error;
    }
  }

  // Trasferire la leadership
  async transferLeadership(allianceId, newLeaderId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/alliances/${allianceId}/transfer-leadership`, {
        newLeaderId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Errore nel trasferimento leadership:', error);
      throw error;
    }
  }
}

export default new AllianceService();