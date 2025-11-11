import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

const PlayerManagement = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('username');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    loadPlayers();
  }, []);

  const loadPlayers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllPlayers();
      setPlayers(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminStatus = async (playerId, currentStatus) => {
    try {
      await adminService.updatePlayerAdmin(playerId, !currentStatus);
      setPlayers(players.map(player => 
        player.id === playerId 
          ? { ...player, is_admin: !currentStatus }
          : player
      ));
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredPlayers = players
    .filter(player => 
      player.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.race_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const getPlayerStatusBadge = (player) => {
    if (player.is_admin) {
      return <span className="badge admin-badge">👑 Admin</span>;
    }
    return <span className="badge player-badge">👤 Giocatore</span>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('it-IT');
  };

  if (loading) {
    return <div className="admin-loading">Caricamento giocatori...</div>;
  }

  if (error) {
    return (
      <div className="admin-card">
        <h3>❌ Errore</h3>
        <p>{error}</p>
        <button className="admin-button" onClick={loadPlayers}>
          🔄 Riprova
        </button>
      </div>
    );
  }

  return (
    <div className="player-management">
      <div className="management-header">
        <h2>👥 Gestione Giocatori</h2>
        <div className="header-stats">
          <span className="stat">Totale: {players.length}</span>
          <span className="stat">Admin: {players.filter(p => p.is_admin).length}</span>
          <span className="stat">Giocatori: {players.filter(p => !p.is_admin).length}</span>
        </div>
      </div>

      <div className="controls">
        <div className="admin-card">
          <div className="controls-row">
            <div className="search-group">
              <label>🔍 Cerca giocatori:</label>
              <input
                type="text"
                className="admin-input"
                placeholder="Nome utente o razza..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="sort-group">
              <label>📊 Ordina per:</label>
              <select
                className="admin-input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="username">Nome utente</option>
                <option value="race_name">Razza</option>
                <option value="created_at">Data registrazione</option>
                <option value="is_admin">Stato admin</option>
              </select>
            </div>
            
            <div className="order-group">
              <label>🔄 Ordine:</label>
              <select
                className="admin-input"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="asc">Crescente</option>
                <option value="desc">Decrescente</option>
              </select>
            </div>
            
            <button className="admin-button" onClick={loadPlayers}>
              🔄 Aggiorna
            </button>
          </div>
        </div>
      </div>

      <div className="players-list">
        <div className="admin-card">
          <h3>📋 Lista Giocatori ({filteredPlayers.length})</h3>
          
          {filteredPlayers.length === 0 ? (
            <p className="no-players">Nessun giocatore trovato con i criteri di ricerca.</p>
          ) : (
            <div className="players-grid">
              {filteredPlayers.map(player => (
                <div key={player.id} className="player-card">
                  <div className="player-header">
                    <div className="player-info">
                      <h4 className="player-name">{player.username}</h4>
                      {getPlayerStatusBadge(player)}
                    </div>
                    <div className="player-actions">
                      <button
                        className={`admin-button ${player.is_admin ? 'danger' : 'success'}`}
                        onClick={() => toggleAdminStatus(player.id, player.is_admin)}
                        title={player.is_admin ? 'Rimuovi privilegi admin' : 'Concedi privilegi admin'}
                      >
                        {player.is_admin ? '👑➖' : '👑➕'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="player-details">
                    <div className="detail-item">
                      <span className="detail-label">🏰 Razza:</span>
                      <span className="detail-value">{player.race_name || 'Non selezionata'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">📅 Registrato:</span>
                      <span className="detail-value">{formatDate(player.created_at)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">🆔 ID:</span>
                      <span className="detail-value">#{player.id}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .player-management {
          width: 100%;
        }

        .management-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 15px;
        }

        .management-header h2 {
          margin: 0;
          color: white;
          font-size: 1.8rem;
        }

        .header-stats {
          display: flex;
          gap: 15px;
        }

        .stat {
          background: rgba(255, 255, 255, 0.1);
          padding: 8px 12px;
          border-radius: 20px;
          color: white;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .controls {
          margin-bottom: 30px;
        }

        .controls-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr auto;
          gap: 15px;
          align-items: end;
        }

        .search-group,
        .sort-group,
        .order-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .search-group label,
        .sort-group label,
        .order-group label {
          color: white;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .no-players {
          text-align: center;
          color: rgba(255, 255, 255, 0.6);
          font-style: italic;
          padding: 40px 20px;
        }

        .players-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .player-card {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: transform 0.3s ease;
        }

        .player-card:hover {
          transform: translateY(-3px);
        }

        .player-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 15px;
        }

        .player-info {
          flex: 1;
        }

        .player-name {
          margin: 0 0 8px 0;
          color: white;
          font-size: 1.2rem;
          font-weight: 600;
        }

        .badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .admin-badge {
          background: linear-gradient(45deg, #f39c12, #e67e22);
          color: white;
        }

        .player-badge {
          background: rgba(255, 255, 255, 0.2);
          color: white;
        }

        .player-actions {
          display: flex;
          gap: 5px;
        }

        .player-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .detail-label {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.9rem;
        }

        .detail-value {
          color: white;
          font-weight: 500;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .management-header {
            flex-direction: column;
            text-align: center;
          }
          
          .controls-row {
            grid-template-columns: 1fr;
            gap: 15px;
          }
          
          .players-grid {
            grid-template-columns: 1fr;
          }
          
          .player-header {
            flex-direction: column;
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default PlayerManagement;