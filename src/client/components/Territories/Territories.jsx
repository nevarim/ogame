import React, { useState, useEffect } from 'react';
import './Territories.css';

const Territories = () => {
  const [activeTab, setActiveTab] = useState('regions');
  const [regions, setRegions] = useState([]);
  const [playerSettlements, setPlayerSettlements] = useState([]);
  const [battleHistory, setBattleHistory] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedSettlement, setSelectedSettlement] = useState(null);
  const [conquerableTerritories, setConquerableTerritories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Carica dati iniziali
  useEffect(() => {
    loadRegions();
    loadPlayerSettlements();
    loadBattleHistory();
  }, []);

  const loadRegions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/territories/regions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setRegions(data.data);
      }
    } catch (error) {
      console.error('Errore nel caricamento delle regioni:', error);
    }
  };

  const loadPlayerSettlements = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/territories/settlements', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPlayerSettlements(data.data);
      }
    } catch (error) {
      console.error('Errore nel caricamento degli insediamenti:', error);
    }
  };

  const loadBattleHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/territories/battles/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setBattleHistory(data.data.battles);
      }
    } catch (error) {
      console.error('Errore nel caricamento della storia delle battaglie:', error);
    }
  };

  const loadConquerableTerritories = async (settlementId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/territories/settlements/${settlementId}/conquerable`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setConquerableTerritories(data.data);
      }
    } catch (error) {
      console.error('Errore nel caricamento dei territori conquistabili:', error);
    }
  };

  const handleConquerTerritory = async (territoryId, attackingSettlementId) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/territories/territories/${territoryId}/conquer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          attackingSettlementId,
          armyComposition: {
            warriors: 100,
            archers: 50,
            cavalry: 25
          }
        })
      });

      const data = await response.json();
      if (data.success) {
        setSuccess(data.message);
        loadRegions();
        loadPlayerSettlements();
        loadBattleHistory();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Errore durante la conquista del territorio');
    } finally {
      setLoading(false);
    }
  };

  const handleColonizeTerritory = async (territoryId, settlementName) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/territories/territories/${territoryId}/colonize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          settlementName,
          settlementType: 'village'
        })
      });

      const data = await response.json();
      if (data.success) {
        setSuccess(data.message);
        loadRegions();
        loadPlayerSettlements();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Errore durante la colonizzazione del territorio');
    } finally {
      setLoading(false);
    }
  };

  const renderRegions = () => (
    <div className="regions-container">
      <h3>🗺️ Mappa delle Regioni</h3>
      <div className="regions-grid">
        {regions.map(region => (
          <div key={region.id} className="region-card">
            <h4>{region.name}</h4>
            <p className="region-description">{region.description}</p>
            <div className="region-info">
              <span className="biome">🌍 {region.biome_type}</span>
              <span className="climate">🌡️ {region.climate}</span>
              <span className="danger">⚔️ Pericolo: {region.danger_level}/10</span>
            </div>
            <button 
              className="explore-button"
              onClick={() => setSelectedRegion(region)}
            >
              Esplora Regione
            </button>
            
            {selectedRegion?.id === region.id && (
              <div className="territories-list">
                <h5>Territori nella regione:</h5>
                {region.territories.map(territory => (
                  <div key={territory.id} className="territory-item">
                    <div className="territory-info">
                      <span className="territory-name">{territory.name || `Territorio ${territory.id}`}</span>
                      <span className="territory-type">{territory.territory_type}</span>
                      <span className="territory-size">{territory.size}</span>
                    </div>
                    
                    {territory.settlements.length > 0 ? (
                      <div className="territory-occupied">
                        <span>🏰 Occupato da: {territory.settlements[0].player.username}</span>
                        {territory.settlements[0].player.username !== localStorage.getItem('username') && (
                          <button 
                            className="attack-button"
                            onClick={() => {
                              const settlementId = playerSettlements[0]?.id;
                              if (settlementId) {
                                handleConquerTerritory(territory.id, settlementId);
                              }
                            }}
                            disabled={loading || playerSettlements.length === 0}
                          >
                            ⚔️ Attacca
                          </button>
                        )}
                      </div>
                    ) : (
                      <button 
                        className="colonize-button"
                        onClick={() => {
                          const name = prompt('Nome del nuovo insediamento:');
                          if (name) {
                            handleColonizeTerritory(territory.id, name);
                          }
                        }}
                        disabled={loading}
                      >
                        🏗️ Colonizza
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettlements = () => (
    <div className="settlements-container">
      <h3>🏰 I Tuoi Insediamenti</h3>
      <div className="settlements-grid">
        {playerSettlements.map(settlement => (
          <div key={settlement.id} className="settlement-card">
            <h4>{settlement.name}</h4>
            <div className="settlement-info">
              <span className="settlement-type">🏘️ {settlement.settlement_type}</span>
              <span className="settlement-level">⭐ Livello {settlement.level}</span>
              <span className="population">👥 {settlement.population}/{settlement.max_population}</span>
            </div>
            
            <div className="territory-details">
              <p><strong>Territorio:</strong> {settlement.territory.name || `Territorio ${settlement.territory.id}`}</p>
              <p><strong>Regione:</strong> {settlement.territory.region.name}</p>
              <p><strong>Tipo:</strong> {settlement.territory.territory_type}</p>
            </div>

            <div className="settlement-actions">
              <button 
                className="view-conquerable-button"
                onClick={() => {
                  setSelectedSettlement(settlement);
                  loadConquerableTerritories(settlement.id);
                }}
              >
                🗡️ Territori Conquistabili
              </button>
            </div>

            {selectedSettlement?.id === settlement.id && (
              <div className="conquerable-territories">
                <h5>Territori conquistabili nelle vicinanze:</h5>
                {conquerableTerritories.length > 0 ? (
                  conquerableTerritories.map(item => (
                    <div key={item.territory.id} className="conquerable-item">
                      <div className="territory-info">
                        <span>{item.territory.name || `Territorio ${item.territory.id}`}</span>
                        <span>🕐 {item.travelTime} min</span>
                        <span>🛤️ {item.connectionType}</span>
                      </div>
                      <button 
                        className="attack-button"
                        onClick={() => handleConquerTerritory(item.territory.id, settlement.id)}
                        disabled={loading}
                      >
                        ⚔️ Attacca
                      </button>
                    </div>
                  ))
                ) : (
                  <p>Nessun territorio conquistabile nelle vicinanze</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderBattleHistory = () => (
    <div className="battle-history-container">
      <h3>⚔️ Storia delle Battaglie</h3>
      <div className="battles-list">
        {battleHistory.length > 0 ? (
          battleHistory.map(battle => (
            <div key={battle.id} className="battle-item">
              <div className="battle-header">
                <span className="battle-date">
                  {new Date(battle.created_at).toLocaleDateString()}
                </span>
                <span className={`battle-result ${battle.battle_result?.attackerWins ? 'victory' : 'defeat'}`}>
                  {battle.battle_result?.attackerWins ? '🏆 Vittoria' : '💀 Sconfitta'}
                </span>
              </div>
              
              <div className="battle-details">
                <p><strong>Da:</strong> {battle.fromSettlement?.name}</p>
                <p><strong>Verso:</strong> {battle.targetTerritory?.name || `Territorio ${battle.target_territory_id}`}</p>
                <p><strong>Tipo:</strong> {battle.expedition_type}</p>
                
                {battle.battle_result && (
                  <div className="battle-stats">
                    <p><strong>Perdite Attaccante:</strong> {battle.battle_result.attackerLosses}</p>
                    <p><strong>Perdite Difensore:</strong> {battle.battle_result.defenderLosses}</p>
                    {battle.battle_result.territoryConquered && (
                      <p className="territory-conquered">🏰 Territorio conquistato!</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>Nessuna battaglia registrata</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="territories-page">
      <div className="territories-header">
        <h1>🗺️ Sistema Territori Fantasy</h1>
        <p>Esplora, colonizza e conquista nuovi territori per espandere il tuo impero!</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      {loading && <div className="loading-message">⏳ Operazione in corso...</div>}

      <div className="territories-tabs">
        <button 
          className={`tab-button ${activeTab === 'regions' ? 'active' : ''}`}
          onClick={() => setActiveTab('regions')}
        >
          🗺️ Regioni
        </button>
        <button 
          className={`tab-button ${activeTab === 'settlements' ? 'active' : ''}`}
          onClick={() => setActiveTab('settlements')}
        >
          🏰 I Miei Insediamenti
        </button>
        <button 
          className={`tab-button ${activeTab === 'battles' ? 'active' : ''}`}
          onClick={() => setActiveTab('battles')}
        >
          ⚔️ Storia Battaglie
        </button>
      </div>

      <div className="territories-content">
        {activeTab === 'regions' && renderRegions()}
        {activeTab === 'settlements' && renderSettlements()}
        {activeTab === 'battles' && renderBattleHistory()}
      </div>
    </div>
  );
};

export default Territories;