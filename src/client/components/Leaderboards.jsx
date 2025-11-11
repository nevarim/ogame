import React, { useState, useEffect } from 'react';
import './Leaderboards.css';

const Leaderboards = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [myRanking, setMyRanking] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [isUpdatingPoints, setIsUpdatingPoints] = useState(false);

  const tabs = [
    { id: 'general', name: 'Generale', icon: '🏆' },
    { id: 'military', name: 'Militare', icon: '⚔️' },
    { id: 'economic', name: 'Economica', icon: '💰' },
    { id: 'research', name: 'Ricerca', icon: '🔬' }
  ];

  // Carica la classifica
  const loadLeaderboard = async (tab = activeTab, page = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/leaderboard/${tab}?page=${page}&limit=50`);
      const data = await response.json();
      
      if (data.success) {
        setLeaderboardData(data.data.leaderboard);
        setPagination(data.data.pagination);
      } else {
        setError(data.message || 'Errore nel caricamento della classifica');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nel caricamento della classifica:', err);
    } finally {
      setLoading(false);
    }
  };

  // Carica il ranking del giocatore
  const loadMyRanking = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await fetch('/api/leaderboard/my-ranking', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (data.success) {
        setMyRanking(data.data);
      }
    } catch (err) {
      console.error('Errore nel caricamento del ranking personale:', err);
    }
  };

  // Carica le statistiche
  const loadStats = async () => {
    try {
      const response = await fetch('/api/leaderboard/stats');
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Errore nel caricamento delle statistiche:', err);
    }
  };

  // Aggiorna i punti del giocatore
  const updateMyPoints = async () => {
    setIsUpdatingPoints(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await fetch('/api/leaderboard/update-points', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      
      if (data.success) {
        await loadMyRanking();
        await loadLeaderboard();
        alert('Punteggi aggiornati con successo!');
      } else {
        alert(data.message || 'Errore nell\'aggiornamento dei punteggi');
      }
    } catch (err) {
      console.error('Errore nell\'aggiornamento dei punti:', err);
      alert('Errore di connessione');
    } finally {
      setIsUpdatingPoints(false);
    }
  };

  // Cerca giocatori
  const searchPlayers = async (term) => {
    if (term.length < 2) {
      setSearchResults([]);
      return;
    }
    
    try {
      const response = await fetch(`/api/leaderboard/search?username=${encodeURIComponent(term)}&limit=10`);
      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.data);
      }
    } catch (err) {
      console.error('Errore nella ricerca:', err);
    }
  };

  // Gestisce il cambio di tab
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCurrentPage(1);
    loadLeaderboard(tabId, 1);
  };

  // Gestisce il cambio di pagina
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    loadLeaderboard(activeTab, newPage);
  };

  // Gestisce la ricerca
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    searchPlayers(term);
  };

  // Ottieni il valore del punteggio in base al tab attivo
  const getScoreValue = (player, tab) => {
    switch (tab) {
      case 'military': return player.military_points;
      case 'economic': return player.economic_points;
      case 'research': return player.research_points;
      default: return player.total_points;
    }
  };

  // Ottieni il rank in base al tab attivo
  const getRankValue = (player, tab) => {
    switch (tab) {
      case 'military': return player.rank_military;
      case 'economic': return player.rank_economic;
      case 'research': return player.rank_research;
      default: return player.rank_total;
    }
  };

  // Formatta i numeri
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num?.toLocaleString() || '0';
  };

  useEffect(() => {
    loadLeaderboard();
    loadMyRanking();
    loadStats();
  }, []);

  return (
    <div className="leaderboards-container">
      <div className="leaderboards-header">
        <h2>🏆 Classifiche Globali</h2>
        <div className="header-actions">
          <button 
            className="update-points-btn"
            onClick={updateMyPoints}
            disabled={isUpdatingPoints}
          >
            {isUpdatingPoints ? '⏳ Aggiornando...' : '🔄 Aggiorna Punti'}
          </button>
        </div>
      </div>

      {/* Statistiche generali */}
      {stats && (
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <div className="stat-value">{stats.total_players}</div>
              <div className="stat-label">Giocatori Totali</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-info">
              <div className="stat-value">{formatNumber(stats.max_total_points)}</div>
              <div className="stat-label">Punteggio Massimo</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚔️</div>
            <div className="stat-info">
              <div className="stat-value">{formatNumber(stats.max_military_points)}</div>
              <div className="stat-label">Potenza Militare Max</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <div className="stat-value">{formatNumber(stats.max_economic_points)}</div>
              <div className="stat-label">Potenza Economica Max</div>
            </div>
          </div>
        </div>
      )}

      {/* Il mio ranking */}
      {myRanking && (
        <div className="my-ranking">
          <h3>📊 La Mia Posizione</h3>
          <div className="ranking-cards">
            <div className="ranking-card">
              <div className="ranking-type">Generale</div>
              <div className="ranking-position">#{myRanking.rank_total || 'N/A'}</div>
              <div className="ranking-points">{formatNumber(myRanking.total_points)} punti</div>
            </div>
            <div className="ranking-card military">
              <div className="ranking-type">Militare</div>
              <div className="ranking-position">#{myRanking.rank_military || 'N/A'}</div>
              <div className="ranking-points">{formatNumber(myRanking.military_points)} punti</div>
            </div>
            <div className="ranking-card economic">
              <div className="ranking-type">Economica</div>
              <div className="ranking-position">#{myRanking.rank_economic || 'N/A'}</div>
              <div className="ranking-points">{formatNumber(myRanking.economic_points)} punti</div>
            </div>
            <div className="ranking-card research">
              <div className="ranking-type">Ricerca</div>
              <div className="ranking-position">#{myRanking.rank_research || 'N/A'}</div>
              <div className="ranking-points">{formatNumber(myRanking.research_points)} punti</div>
            </div>
          </div>
        </div>
      )}

      {/* Ricerca giocatori */}
      <div className="search-section">
        <div className="search-input-container">
          <input
            type="text"
            placeholder="🔍 Cerca giocatori..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((player, index) => (
              <div key={player.id} className="search-result-item">
                <div className="player-info">
                  <span className="player-name">{player.player.username}</span>
                  <span className="player-race">{player.player.race?.name}</span>
                </div>
                <div className="player-points">
                  <span className="total-points">{formatNumber(player.total_points)} punti</span>
                  <span className="rank">#{player.rank_total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tab delle classifiche */}
      <div className="leaderboard-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => handleTabChange(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-name">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Contenuto della classifica */}
      <div className="leaderboard-content">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Caricamento classifica...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>❌ {error}</p>
            <button onClick={() => loadLeaderboard()} className="retry-btn">
              🔄 Riprova
            </button>
          </div>
        ) : (
          <>
            <div className="leaderboard-table">
              <div className="table-header">
                <div className="header-rank">Posizione</div>
                <div className="header-player">Giocatore</div>
                <div className="header-race">Razza</div>
                <div className="header-level">Livello</div>
                <div className="header-points">Punteggio</div>
              </div>
              
              {leaderboardData.map((player, index) => {
                const rank = getRankValue(player, activeTab) || ((currentPage - 1) * 50 + index + 1);
                const isCurrentUser = player.player.id === JSON.parse(localStorage.getItem('user') || '{}').id;
                
                return (
                  <div 
                    key={player.id} 
                    className={`table-row ${isCurrentUser ? 'current-user' : ''} ${rank <= 3 ? `rank-${rank}` : ''}`}
                  >
                    <div className="row-rank">
                      <span className="rank-number">#{rank}</span>
                      {rank === 1 && <span className="rank-medal">🥇</span>}
                      {rank === 2 && <span className="rank-medal">🥈</span>}
                      {rank === 3 && <span className="rank-medal">🥉</span>}
                    </div>
                    <div className="row-player">
                      <span className="player-name">{player.player.username}</span>
                      {isCurrentUser && <span className="you-badge">TU</span>}
                    </div>
                    <div className="row-race">{player.player.race?.name || 'N/A'}</div>
                    <div className="row-level">{player.player.level}</div>
                    <div className="row-points">{formatNumber(getScoreValue(player, activeTab))}</div>
                  </div>
                );
              })}
            </div>

            {/* Paginazione */}
            {pagination && pagination.totalPages > 1 && (
              <div className="pagination">
                <button 
                  className="page-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={!pagination.hasPrev}
                >
                  ← Precedente
                </button>
                
                <div className="page-info">
                  Pagina {pagination.currentPage} di {pagination.totalPages}
                </div>
                
                <button 
                  className="page-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!pagination.hasNext}
                >
                  Successiva →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Leaderboards;