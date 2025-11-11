import React, { useState, useEffect, useRef } from 'react';
import LoadingSpinner from '../common/LoadingSpinner';
import notificationManager from '../../utils/notifications';
import './SystemLogs.css';

const SystemLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [logsPerPage] = useState(50);
  const [sortOrder, setSortOrder] = useState('desc');
  const intervalRef = useRef(null);
  const logsEndRef = useRef(null);

  useEffect(() => {
    loadLogs();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(loadLogs, refreshInterval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoRefresh, refreshInterval]);

  const loadLogs = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        level: filterLevel !== 'all' ? filterLevel : '',
        category: filterCategory !== 'all' ? filterCategory : '',
        search: searchTerm,
        date_from: dateFrom,
        date_to: dateTo,
        sort: sortOrder,
        page: currentPage,
        limit: logsPerPage
      });
      
      const response = await fetch(`/api/admin/logs?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs || []);
      } else {
        if (showLoading) {
          notificationManager.error('Errore nel caricamento dei log');
        }
      }
    } catch (error) {
      console.error('Errore nel caricamento log:', error);
      if (showLoading) {
        notificationManager.error('Errore di connessione');
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const clearLogs = async () => {
    if (!window.confirm('Sei sicuro di voler cancellare tutti i log? Questa azione non può essere annullata.')) {
      return;
    }
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/logs/clear', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        notificationManager.success('Log cancellati con successo');
        setLogs([]);
        setCurrentPage(1);
      } else {
        const errorData = await response.json();
        notificationManager.error(errorData.message || 'Errore nella cancellazione dei log');
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const exportLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        level: filterLevel !== 'all' ? filterLevel : '',
        category: filterCategory !== 'all' ? filterCategory : '',
        search: searchTerm,
        date_from: dateFrom,
        date_to: dateTo,
        format: 'csv'
      });
      
      const response = await fetch(`/api/admin/logs/export?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `system_logs_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        notificationManager.success('Log esportati con successo');
      } else {
        notificationManager.error('Errore nell\'esportazione dei log');
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredLogs = logs.filter(log => {
    const matchesLevel = filterLevel === 'all' || log.level === filterLevel;
    const matchesCategory = filterCategory === 'all' || log.category === filterCategory;
    const matchesSearch = !searchTerm || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user_id?.toString().includes(searchTerm) ||
      log.ip_address?.includes(searchTerm);
    
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const logDate = new Date(log.created_at);
      if (dateFrom) {
        matchesDate = matchesDate && logDate >= new Date(dateFrom);
      }
      if (dateTo) {
        matchesDate = matchesDate && logDate <= new Date(dateTo + 'T23:59:59');
      }
    }
    
    return matchesLevel && matchesCategory && matchesSearch && matchesDate;
  });

  // Paginazione
  const indexOfLastLog = currentPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstLog, indexOfLastLog);
  const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('it-IT');
  };

  const getLevelBadge = (level) => {
    const levelClasses = {
      error: 'level-error',
      warning: 'level-warning',
      info: 'level-info',
      debug: 'level-debug',
      success: 'level-success'
    };
    
    const levelLabels = {
      error: 'ERRORE',
      warning: 'AVVISO',
      info: 'INFO',
      debug: 'DEBUG',
      success: 'SUCCESSO'
    };
    
    return (
      <span className={`level-badge ${levelClasses[level] || levelClasses.info}`}>
        {levelLabels[level] || level.toUpperCase()}
      </span>
    );
  };

  const getCategoryIcon = (category) => {
    const icons = {
      auth: '🔐',
      admin: '⚙️',
      game: '🎮',
      system: '💻',
      security: '🛡️',
      database: '🗄️',
      api: '🔌',
      user: '👤'
    };
    return icons[category] || '📝';
  };

  return (
    <div className="system-logs">
      <div className="section-header">
        <h3>Log di Sistema</h3>
        <div className="header-actions">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`btn ${autoRefresh ? 'btn-success' : 'btn-secondary'}`}
            title={autoRefresh ? 'Disabilita aggiornamento automatico' : 'Abilita aggiornamento automatico'}
          >
            {autoRefresh ? '⏸️' : '▶️'} Auto-refresh
          </button>
          <button
            onClick={() => loadLogs()}
            className="btn btn-primary"
            disabled={loading}
          >
            🔄 Aggiorna
          </button>
          <button
            onClick={exportLogs}
            className="btn btn-info"
            disabled={loading}
          >
            📥 Esporta
          </button>
          <button
            onClick={clearLogs}
            className="btn btn-danger"
            disabled={loading}
          >
            🗑️ Cancella
          </button>
        </div>
      </div>

      {/* Controlli filtri */}
      <div className="controls-section">
        <div className="filters-row">
          <div className="filter-group">
            <label>Livello:</label>
            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              <option value="all">Tutti</option>
              <option value="error">Errori</option>
              <option value="warning">Avvisi</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
              <option value="success">Successo</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Categoria:</label>
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              <option value="all">Tutte</option>
              <option value="auth">Autenticazione</option>
              <option value="admin">Admin</option>
              <option value="game">Gioco</option>
              <option value="system">Sistema</option>
              <option value="security">Sicurezza</option>
              <option value="database">Database</option>
              <option value="api">API</option>
              <option value="user">Utente</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Ordinamento:</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="filter-select"
            >
              <option value="desc">Più recenti</option>
              <option value="asc">Più vecchi</option>
            </select>
          </div>
        </div>
        
        <div className="search-row">
          <div className="search-group">
            <label>Cerca:</label>
            <input
              type="text"
              placeholder="Cerca nei messaggi, ID utente, IP..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
            />
          </div>
        </div>
        
        <div className="date-row">
          <div className="date-group">
            <label>Da:</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setCurrentPage(1);
              }}
              className="date-input"
            />
          </div>
          
          <div className="date-group">
            <label>A:</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setCurrentPage(1);
              }}
              className="date-input"
            />
          </div>
          
          {autoRefresh && (
            <div className="refresh-group">
              <label>Intervallo (ms):</label>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="filter-select"
              >
                <option value={1000}>1 secondo</option>
                <option value={5000}>5 secondi</option>
                <option value={10000}>10 secondi</option>
                <option value={30000}>30 secondi</option>
                <option value={60000}>1 minuto</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Statistiche */}
      <div className="stats-summary">
        <div className="stat-item">
          <span className="stat-label">Totale Log:</span>
          <span className="stat-value">{logs.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Filtrati:</span>
          <span className="stat-value">{filteredLogs.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Errori:</span>
          <span className="stat-value error">{logs.filter(l => l.level === 'error').length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Avvisi:</span>
          <span className="stat-value warning">{logs.filter(l => l.level === 'warning').length}</span>
        </div>
      </div>

      {/* Lista log */}
      <div className="logs-container">
        <div className="logs-header">
          <span>Log di Sistema ({filteredLogs.length} elementi)</span>
          {autoRefresh && (
            <span className="auto-refresh-indicator">
              🔄 Auto-refresh attivo ({refreshInterval / 1000}s)
            </span>
          )}
        </div>
        
        <div className="logs-list">
          {currentLogs.length === 0 ? (
            <div className="no-logs">
              <p>Nessun log trovato con i filtri selezionati.</p>
            </div>
          ) : (
            currentLogs.map((log, index) => (
              <div key={`${log.id}-${index}`} className={`log-entry log-${log.level}`}>
                <div className="log-header">
                  <div className="log-meta">
                    <span className="log-timestamp">{formatDate(log.created_at)}</span>
                    {getLevelBadge(log.level)}
                    <span className="log-category">
                      {getCategoryIcon(log.category)} {log.category}
                    </span>
                  </div>
                  <div className="log-details">
                    {log.user_id && (
                      <span className="log-user">👤 User: {log.user_id}</span>
                    )}
                    {log.ip_address && (
                      <span className="log-ip">🌐 IP: {log.ip_address}</span>
                    )}
                  </div>
                </div>
                
                <div className="log-message">
                  {log.message}
                </div>
                
                {log.details && (
                  <div className="log-extra">
                    <details>
                      <summary>Dettagli aggiuntivi</summary>
                      <pre>{JSON.stringify(JSON.parse(log.details), null, 2)}</pre>
                    </details>
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Paginazione */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            ← Precedente
          </button>
          
          <div className="page-numbers">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, currentPage - 2) + i;
              if (pageNum > totalPages) return null;
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`btn ${currentPage === pageNum ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="btn btn-secondary"
          >
            Successiva →
          </button>
        </div>
      )}

      {/* Azioni rapide */}
      <div className="quick-actions">
        <button
          onClick={scrollToBottom}
          className="btn btn-info btn-sm"
          title="Vai in fondo"
        >
          ⬇️ Vai in fondo
        </button>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="btn btn-info btn-sm"
          title="Vai in cima"
        >
          ⬆️ Vai in cima
        </button>
      </div>

      {loading && (
        <LoadingSpinner
          overlay={true}
          text="Caricamento log..."
          type="orbit"
        />
      )}
    </div>
  );
};

export default SystemLogs;