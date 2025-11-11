import React, { useState, useEffect, useRef } from 'react';
import './AllianceChat.css';

const AllianceChat = ({ allianceId, playerId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Scroll automatico verso il basso
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Carica i messaggi della chat
  const loadMessages = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/chat/alliance/${allianceId}/messages`, {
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

  // Invia un nuovo messaggio
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/chat/alliance/${allianceId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: newMessage.trim(),
          message_type: 'text'
        })
      });

      if (response.ok) {
        setNewMessage('');
        loadMessages(); // Ricarica i messaggi
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nell\'invio del messaggio');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore invio messaggio:', err);
    }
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

  // Carica i messaggi all'avvio e imposta polling
  useEffect(() => {
    if (allianceId) {
      loadMessages();
      
      // Polling ogni 5 secondi per nuovi messaggi
      const interval = setInterval(loadMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [allianceId]);

  // Scroll automatico quando arrivano nuovi messaggi
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!allianceId) {
    return (
      <div className="alliance-chat">
        <div className="chat-header">
          <h3>Chat Alleanza</h3>
        </div>
        <div className="chat-content">
          <div className="no-alliance-message">
            Devi essere membro di un'alleanza per accedere alla chat.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="alliance-chat">
      <div className="chat-header">
        <h3>Chat Alleanza</h3>
        <button 
          className="refresh-btn"
          onClick={loadMessages}
          disabled={loading}
        >
          {loading ? '⟳' : '↻'}
        </button>
      </div>

      {error && (
        <div className="chat-error">
          {error}
        </div>
      )}

      <div className="chat-messages" ref={chatContainerRef}>
        {loading && messages.length === 0 ? (
          <div className="loading-messages">
            Caricamento messaggi...
          </div>
        ) : messages.length === 0 ? (
          <div className="no-messages">
            Nessun messaggio nella chat. Inizia la conversazione!
          </div>
        ) : (
          messages.map((message) => (
            <div 
              key={message.id} 
              className={`message ${message.player_id === playerId ? 'own-message' : 'other-message'}`}
            >
              <div className="message-header">
                <span className="message-author">
                  {message.player?.username || 'Giocatore Sconosciuto'}
                </span>
                <span className="message-time">
                  {formatMessageTime(message.created_at)}
                </span>
                {message.is_edited && (
                  <span className="message-edited">(modificato)</span>
                )}
              </div>
              <div className="message-content">
                {message.message}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={sendMessage}>
        <div className="chat-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Scrivi un messaggio..."
            className="chat-input"
            maxLength={500}
            disabled={loading}
          />
          <button 
            type="submit" 
            className="send-btn"
            disabled={loading || !newMessage.trim()}
          >
            Invia
          </button>
        </div>
        <div className="message-counter">
          {newMessage.length}/500
        </div>
      </form>
    </div>
  );
};

export default AllianceChat;