import React, { useState, useEffect, useRef } from 'react';
import './PrivateMessages.css';

const PrivateMessages = ({ playerId }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [newConversationUsername, setNewConversationUsername] = useState('');
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);

  // Scroll automatico verso il basso
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Carica le conversazioni
  const loadConversations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chat/conversations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations || []);
        setError('');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nel caricamento delle conversazioni');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore caricamento conversazioni:', err);
    }
  };

  // Carica i messaggi di una conversazione
  const loadMessages = async (conversationId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        setError('');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nel caricamento dei messaggi');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore caricamento messaggi:', err);
    } finally {
      setLoading(false);
    }
  };

  // Invia un messaggio
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/chat/conversations/${selectedConversation.id}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: newMessage.trim()
        })
      });

      if (response.ok) {
        setNewMessage('');
        loadMessages(selectedConversation.id);
        loadConversations(); // Aggiorna la lista delle conversazioni
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nell\'invio del messaggio');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore invio messaggio:', err);
    }
  };

  // Inizia una nuova conversazione
  const startNewConversation = async (e) => {
    e.preventDefault();
    if (!newConversationUsername.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: newConversationUsername.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        setNewConversationUsername('');
        setShowNewConversation(false);
        loadConversations();
        setSelectedConversation(data.conversation);
        loadMessages(data.conversation.id);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nella creazione della conversazione');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore creazione conversazione:', err);
    }
  };

  // Carica il conteggio dei messaggi non letti
  const loadUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chat/unread-count', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.unread_count || 0);
      }
    } catch (err) {
      console.error('Errore caricamento messaggi non letti:', err);
    }
  };

  // Seleziona una conversazione
  const selectConversation = (conversation) => {
    setSelectedConversation(conversation);
    loadMessages(conversation.id);
  };

  // Formatta la data del messaggio
  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('it-IT', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleDateString('it-IT', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  // Ottieni il nome dell'altro partecipante
  const getOtherParticipant = (conversation) => {
    if (conversation.participant1_id === playerId) {
      return conversation.participant2?.username || 'Utente Sconosciuto';
    } else {
      return conversation.participant1?.username || 'Utente Sconosciuto';
    }
  };

  // Carica dati all'avvio
  useEffect(() => {
    loadConversations();
    loadUnreadCount();
    
    // Polling ogni 10 secondi
    const interval = setInterval(() => {
      loadConversations();
      loadUnreadCount();
      if (selectedConversation) {
        loadMessages(selectedConversation.id);
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  // Scroll automatico quando arrivano nuovi messaggi
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="private-messages">
      <div className="messages-header">
        <h3>
          Messaggi Privati
          {unreadCount > 0 && (
            <span className="unread-badge">{unreadCount}</span>
          )}
        </h3>
        <button 
          className="new-conversation-btn"
          onClick={() => setShowNewConversation(!showNewConversation)}
        >
          + Nuova Conversazione
        </button>
      </div>

      {error && (
        <div className="messages-error">
          {error}
        </div>
      )}

      {showNewConversation && (
        <div className="new-conversation-form">
          <form onSubmit={startNewConversation}>
            <input
              type="text"
              value={newConversationUsername}
              onChange={(e) => setNewConversationUsername(e.target.value)}
              placeholder="Nome utente del destinatario"
              className="new-conversation-input"
            />
            <div className="new-conversation-buttons">
              <button type="submit" className="start-conversation-btn">
                Inizia
              </button>
              <button 
                type="button" 
                className="cancel-conversation-btn"
                onClick={() => {
                  setShowNewConversation(false);
                  setNewConversationUsername('');
                }}
              >
                Annulla
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="messages-content">
        <div className="conversations-list">
          <h4>Conversazioni</h4>
          {conversations.length === 0 ? (
            <div className="no-conversations">
              Nessuna conversazione
            </div>
          ) : (
            conversations.map((conversation) => (
              <div 
                key={conversation.id}
                className={`conversation-item ${
                  selectedConversation?.id === conversation.id ? 'selected' : ''
                }`}
                onClick={() => selectConversation(conversation)}
              >
                <div className="conversation-participant">
                  {getOtherParticipant(conversation)}
                </div>
                <div className="conversation-preview">
                  {conversation.last_message_preview || 'Nessun messaggio'}
                </div>
                <div className="conversation-time">
                  {conversation.last_message_at ? 
                    formatMessageTime(conversation.last_message_at) : ''
                  }
                </div>
              </div>
            ))
          )}
        </div>

        <div className="conversation-messages">
          {selectedConversation ? (
            <>
              <div className="conversation-header">
                <h4>{getOtherParticipant(selectedConversation)}</h4>
              </div>
              
              <div className="messages-list">
                {loading && messages.length === 0 ? (
                  <div className="loading-messages">
                    Caricamento messaggi...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="no-messages">
                    Nessun messaggio. Inizia la conversazione!
                  </div>
                ) : (
                  messages.map((message) => (
                    <div 
                      key={message.id}
                      className={`message ${
                        message.sender_id === playerId ? 'own-message' : 'other-message'
                      }`}
                    >
                      <div className="message-content">
                        {message.message}
                      </div>
                      <div className="message-time">
                        {formatMessageTime(message.created_at)}
                        {message.is_read && message.sender_id === playerId && (
                          <span className="read-indicator">✓</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="message-input-form" onSubmit={sendMessage}>
                <div className="message-input-container">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Scrivi un messaggio..."
                    className="message-input"
                    maxLength={500}
                  />
                  <button 
                    type="submit" 
                    className="send-message-btn"
                    disabled={!newMessage.trim()}
                  >
                    Invia
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="no-conversation-selected">
              Seleziona una conversazione per visualizzare i messaggi
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrivateMessages;