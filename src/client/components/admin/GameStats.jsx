import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

const GameStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await adminService.getGameStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Caricamento statistiche...</div>;
  }

  if (error) {
    return (
      <div className="admin-card">
        <h3>❌ Errore</h3>
        <p>{error}</p>
        <button className="admin-button" onClick={loadStats}>
          🔄 Riprova
        </button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Giocatori Totali',
      value: stats?.totalPlayers || 0,
      icon: '👥',
      color: '#3498db'
    },
    {
      title: 'Giocatori Online',
      value: stats?.onlinePlayers || 0,
      icon: '🟢',
      color: '#27ae60'
    },
    {
      title: 'Razze Disponibili',
      value: stats?.totalRaces || 0,
      icon: '🏰',
      color: '#9b59b6'
    },
    {
      title: 'Edifici Totali',
      value: stats?.totalBuildings || 0,
      icon: '🏗️',
      color: '#e67e22'
    },
    {
      title: 'Ricerche',
      value: stats?.totalResearches || 0,
      icon: '🔬',
      color: '#f39c12'
    },
    {
      title: 'Truppe',
      value: stats?.totalTroops || 0,
      icon: '⚔️',
      color: '#e74c3c'
    },
    {
      title: 'Bestie Magiche',
      value: stats?.totalMagicalBeasts || 0,
      icon: '🐉',
      color: '#8e44ad'
    },
    {
      title: 'Truppe Mercenarie',
      value: stats?.totalMercenaryTroops || 0,
      icon: '🗡️',
      color: '#34495e'
    }
  ];

  return (
    <div className="game-stats">
      <div className="stats-header">
        <h2>📊 Statistiche del Gioco</h2>
        <button className="admin-button" onClick={loadStats}>
          🔄 Aggiorna
        </button>
      </div>
      
      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderLeftColor: stat.color }}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-title">{stat.title}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="stats-details">
        <div className="admin-card">
          <h3>📈 Dettagli Sistema</h3>
          <div className="detail-row">
            <span>Ultimo aggiornamento:</span>
            <span>{new Date().toLocaleString('it-IT')}</span>
          </div>
          <div className="detail-row">
            <span>Stato server:</span>
            <span className="status-online">🟢 Online</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .game-stats {
          width: 100%;
        }

        .stats-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .stats-header h2 {
          margin: 0;
          color: white;
          font-size: 1.8rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          border-left: 4px solid;
          backdrop-filter: blur(10px);
          transition: transform 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
        }

        .stat-icon {
          font-size: 2.5rem;
          opacity: 0.8;
        }

        .stat-content {
          flex: 1;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: bold;
          color: white;
          margin-bottom: 5px;
        }

        .stat-title {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.8);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stats-details {
          margin-top: 30px;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .detail-row:last-child {
          border-bottom: none;
        }

        .status-online {
          color: #27ae60;
          font-weight: bold;
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .stats-header {
            flex-direction: column;
            gap: 15px;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default GameStats;