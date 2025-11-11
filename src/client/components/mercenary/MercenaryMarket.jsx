import React, { useState, useEffect } from 'react';
import MercenaryService from '../../services/mercenaryService';
import MercenaryCard from '../dashboard/MercenaryCard';
import './MercenaryMarket.css';

const MercenaryMarket = () => {
  const [availableMercenaries, setAvailableMercenaries] = useState([]);
  const [playerMercenaries, setPlayerMercenaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('available');
  const [selectedRace, setSelectedRace] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  useEffect(() => {
    loadMercenaryData();
  }, []);

  const loadMercenaryData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [availableResponse, playerResponse] = await Promise.all([
        MercenaryService.getAvailableMercenaryTroops(),
        MercenaryService.getPlayerMercenaryTroops()
      ]);

      if (availableResponse.success) {
        setAvailableMercenaries(availableResponse.data || []);
      } else {
        setError('Errore nel caricamento dei mercenari disponibili');
      }

      if (playerResponse.success) {
        setPlayerMercenaries(playerResponse.data || []);
      }
    } catch (err) {
      console.error('Errore nel caricamento dei dati mercenari:', err);
      setError('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const handleRecruitmentUpdate = () => {
    loadMercenaryData();
  };

  // Filtra i mercenari disponibili
  const filteredMercenaries = availableMercenaries.filter(mercenary => {
    const raceMatch = selectedRace === 'all' || mercenary.mercenary_race === selectedRace;
    const typeMatch = selectedType === 'all' || mercenary.tipo === selectedType;
    return raceMatch && typeMatch;
  });

  // Raggruppa per razza
  const groupedMercenaries = filteredMercenaries.reduce((acc, mercenary) => {
    const race = mercenary.mercenary_race;
    if (!acc[race]) {
      acc[race] = [];
    }
    acc[race].push(mercenary);
    return acc;
  }, {});

  // Ottieni le razze uniche
  const availableRaces = [...new Set(availableMercenaries.map(m => m.mercenary_race))];
  const availableTypes = [...new Set(availableMercenaries.map(m => m.tipo))];

  const getRaceIcon = (race) => {
    const icons = {
      'Tengu': '🐦',
      'Hobgoblin': '🛡️',
      'Tiefling': '😈',
      'Dragonborn': '🐉',
      'Githyanki': '🗡️'
    };
    return icons[race] || '⚔️';
  };

  const getRaceDescription = (race) => {
    const descriptions = {
      'Tengu': 'Uccelli umanoidi agili e rapidi, eccellenti come assassini o scout.',
      'Hobgoblin': 'Guerrieri disciplinati, specializzati in tattiche di gruppo e assedi.',
      'Tiefling': 'Discendenti infernali con poteri magici oscuri e resistenza al fuoco.',
      'Dragonborn': 'Discendenti dei draghi con soffio elementale e scaglie resistenti.',
      'Githyanki': 'Guerrieri psionici del piano astrale con lame argentate.'
    };
    return descriptions[race] || 'Mercenari esperti disponibili per il reclutamento.';
  };

  if (loading) {
    return (
      <div className="mercenary-market">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Caricamento mercato mercenari...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mercenary-market">
      <div className="market-header">
        <h1>🏪 Mercato dei Mercenari</h1>
        <p>Recluta potenti guerrieri da razze esotiche per rafforzare il tuo esercito</p>
      </div>

      {error && (
        <div className="error-message">
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="market-tabs">
        <button
          className={`tab-button ${activeTab === 'available' ? 'active' : ''}`}
          onClick={() => setActiveTab('available')}
        >
          <span className="tab-icon">🛒</span>
          <span>Mercenari Disponibili</span>
          <span className="tab-count">({availableMercenaries.length})</span>
        </button>
        <button
          className={`tab-button ${activeTab === 'owned' ? 'active' : ''}`}
          onClick={() => setActiveTab('owned')}
        >
          <span className="tab-icon">👥</span>
          <span>I Tuoi Mercenari</span>
          <span className="tab-count">({playerMercenaries.length})</span>
        </button>
      </div>

      {activeTab === 'available' && (
        <div className="available-mercenaries">
          <div className="market-filters">
            <div className="filter-group">
              <label htmlFor="race-filter">Filtra per Razza:</label>
              <select
                id="race-filter"
                value={selectedRace}
                onChange={(e) => setSelectedRace(e.target.value)}
              >
                <option value="all">Tutte le Razze</option>
                {availableRaces.map(race => (
                  <option key={race} value={race}>
                    {getRaceIcon(race)} {race}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="type-filter">Filtra per Tipo:</label>
              <select
                id="type-filter"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="all">Tutti i Tipi</option>
                {availableTypes.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <button className="refresh-btn" onClick={loadMercenaryData}>
              🔄 Aggiorna
            </button>
          </div>

          {Object.keys(groupedMercenaries).length === 0 ? (
            <div className="empty-state">
              <p>🚫 Nessun mercenario disponibile con i filtri selezionati</p>
              <button onClick={() => {
                setSelectedRace('all');
                setSelectedType('all');
              }}>
                Rimuovi Filtri
              </button>
            </div>
          ) : (
            Object.entries(groupedMercenaries).map(([race, mercenaries]) => (
              <div key={race} className="race-section">
                <div className="race-header">
                  <h2>
                    {getRaceIcon(race)} {race}
                    <span className="race-count">({mercenaries.length} disponibili)</span>
                  </h2>
                  <p className="race-description">{getRaceDescription(race)}</p>
                </div>
                <div className="mercenaries-grid">
                  {mercenaries.map(mercenary => (
                    <MercenaryCard
                      key={mercenary.id}
                      mercenary={mercenary}
                      race={{ name: race, icon: getRaceIcon(race) }}
                      onRecruitmentUpdate={handleRecruitmentUpdate}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'owned' && (
        <div className="owned-mercenaries">
          {playerMercenaries.length === 0 ? (
            <div className="empty-state">
              <p>👤 Non hai ancora reclutato mercenari</p>
              <p>Vai alla sezione "Mercenari Disponibili" per iniziare il reclutamento!</p>
              <button onClick={() => setActiveTab('available')}>
                Esplora Mercenari
              </button>
            </div>
          ) : (
            <div className="owned-mercenaries-list">
              <h3>I Tuoi Mercenari Reclutati</h3>
              <div className="mercenaries-grid">
                {playerMercenaries.map(mercenary => (
                  <div key={`${mercenary.mercenary_troop_id}-${mercenary.id}`} className="owned-mercenary-card">
                    <div className="mercenary-info">
                      <h4>{mercenary.MercenaryTroop?.name || 'Mercenario'}</h4>
                      <p className="mercenary-race">
                        {getRaceIcon(mercenary.MercenaryTroop?.mercenary_race)} 
                        {mercenary.MercenaryTroop?.mercenary_race}
                      </p>
                      <p className="mercenary-type">
                        Tipo: {mercenary.MercenaryTroop?.tipo}
                      </p>
                    </div>
                    <div className="mercenary-quantity">
                      <span className="quantity-label">Quantità:</span>
                      <span className="quantity-value">{mercenary.quantity}</span>
                    </div>
                    <div className="mercenary-stats">
                      <div className="stat">
                        <span>⚔️ {mercenary.MercenaryTroop?.attack_stat}</span>
                      </div>
                      <div className="stat">
                        <span>🛡️ {mercenary.MercenaryTroop?.defense_stat}</span>
                      </div>
                      <div className="stat">
                        <span>⚡ {mercenary.MercenaryTroop?.speed_stat}</span>
                      </div>
                      <div className="stat">
                        <span>📦 {mercenary.MercenaryTroop?.cargo_stat}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MercenaryMarket;