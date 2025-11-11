import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

// Ottieni il token di autorizzazione
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

const chatService = {
  // ===== CHAT ALLEANZA =====
  
  // Ottieni messaggi della chat dell'alleanza
  getAllianceMessages: async (allianceId, page = 1, limit = 50) => {
    try {
      const response = await axios.get(
        `${API_URL}/chat/alliance/${allianceId}/messages`,
        {
          headers: getAuthHeaders(),
          params: { page, limit }
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nel caricamento dei messaggi' };
    }
  },

  // Invia messaggio nella chat dell'alleanza
  sendAllianceMessage: async (allianceId, message, messageType = 'text') => {
    try {
      const response = await axios.post(
        `${API_URL}/chat/alliance/${allianceId}/messages`,
        {
          message,
          message_type: messageType
        },
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nell\'invio del messaggio' };
    }
  },

  // ===== MESSAGGI PRIVATI =====
  
  // Ottieni lista delle conversazioni
  getConversations: async (page = 1, limit = 20) => {
    try {
      const response = await axios.get(
        `${API_URL}/chat/conversations`,
        {
          headers: getAuthHeaders(),
          params: { page, limit }
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nel caricamento delle conversazioni' };
    }
  },

  // Ottieni messaggi di una conversazione
  getConversationMessages: async (conversationId, page = 1, limit = 50) => {
    try {
      const response = await axios.get(
        `${API_URL}/chat/conversations/${conversationId}/messages`,
        {
          headers: getAuthHeaders(),
          params: { page, limit }
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nel caricamento dei messaggi' };
    }
  },

  // Invia messaggio privato
  sendPrivateMessage: async (conversationId, message) => {
    try {
      const response = await axios.post(
        `${API_URL}/chat/conversations/${conversationId}/messages`,
        { message },
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nell\'invio del messaggio' };
    }
  },

  // Inizia nuova conversazione
  startConversation: async (username) => {
    try {
      const response = await axios.post(
        `${API_URL}/chat/conversations`,
        { username },
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nella creazione della conversazione' };
    }
  },

  // ===== BLOCCO GIOCATORI =====
  
  // Blocca un giocatore
  blockPlayer: async (username, reason = '') => {
    try {
      const response = await axios.post(
        `${API_URL}/chat/block`,
        {
          username,
          reason
        },
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nel blocco del giocatore' };
    }
  },

  // Sblocca un giocatore
  unblockPlayer: async (username) => {
    try {
      const response = await axios.delete(
        `${API_URL}/chat/block/${username}`,
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nello sblocco del giocatore' };
    }
  },

  // Ottieni lista giocatori bloccati
  getBlockedPlayers: async () => {
    try {
      const response = await axios.get(
        `${API_URL}/chat/blocked`,
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nel caricamento dei giocatori bloccati' };
    }
  },

  // ===== CONTATORI =====
  
  // Ottieni conteggio messaggi non letti
  getUnreadCount: async () => {
    try {
      const response = await axios.get(
        `${API_URL}/chat/unread-count`,
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nel caricamento dei messaggi non letti' };
    }
  },

  // ===== UTILITÀ =====
  
  // Marca messaggi come letti
  markMessagesAsRead: async (conversationId) => {
    try {
      const response = await axios.put(
        `${API_URL}/chat/conversations/${conversationId}/read`,
        {},
        {
          headers: getAuthHeaders()
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nella marcatura dei messaggi' };
    }
  },

  // Cerca giocatori per username (per autocomplete)
  searchPlayers: async (query) => {
    try {
      const response = await axios.get(
        `${API_URL}/players/search`,
        {
          headers: getAuthHeaders(),
          params: { q: query, limit: 10 }
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Errore nella ricerca dei giocatori' };
    }
  }
};

export default chatService;