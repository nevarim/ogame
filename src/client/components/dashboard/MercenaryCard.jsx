import React, { useState } from 'react';
import MercenaryService from '../../services/mercenaryService';
import './TroopCard.css';

const MercenaryCard = ({ mercenary, race, onRecruitmentUpdate }) => {
  const [isRecruiting, setIsRecruiting] = useState(false);
  const [recruitmentQuantity, setRecruitmentQuantity] = useState(1);
  
  // Supporta sia dati statici che dati dal database
  const {
    name,
    tipo = mercenary.tipo || mercenary.type,
    statistiche = mercenary.statistiche || {
      attacco: mercenary.attack_stat,
      difesa: mercenary.defense_stat,
      velocita: mercenary.speed_stat,
      carico: mercenary.cargo_stat
    },
    costo = mercenary.costo || {
      risorse: mercenary.costs ? mercenary.costs.reduce((acc, cost) => {
        acc[cost.resource.name.toLowerCase()] = cost.base_cost;
        return acc;
      }, {}) : {},
      tempo: mercenary.training_time || 0
    },
    abilitaSpeciali = mercenary.abilitaSpeciali || (mercenary.special_abilities ? JSON.parse(mercenary.special_abilities) : [])
  } = mercenary;

  const getTipoIcon = () => {
    switch (tipo) {
      case 'fanteria': return '⚔️';
      case 'arcieri': return '🏹';
      case 'cavalleria': return '🐎';
      case 'assedio': return '🛡️';
      case 'volante': return '🦅';
      case 'magico': return '✨';
      default: return '👥';
    }
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const handleRecruitment = async () => {
    if (!mercenary.id) {
      alert('Questo mercenario non è ancora disponibile per il reclutamento.');
      return;
    }

    setIsRecruiting(true);
    try {
      const response = await MercenaryService.recruitMercenaryTroops(mercenary.id, recruitmentQuantity);
      
      if (response.success) {
        alert(`Hai reclutato con successo ${recruitmentQuantity} ${name}!`);
        setRecruitmentQuantity(1);
        if (onRecruitmentUpdate) {
          onRecruitmentUpdate();
        }
      } else {
        alert(`Errore nel reclutamento: ${response.error}`);
      }
    } catch (error) {
      console.error('Errore nel reclutamento:', error);
      alert('Errore di connessione durante il reclutamento.');
    } finally {
      setIsRecruiting(false);
    }
  };

  return (
    <div className="troop-card mercenary-card medieval-card">
      <div className="troop-header">
        <div className="race-info">
          <span className="race-icon">{race.icon}</span>
          <span className="race-name">{race.name}</span>
        </div>
        <h3>{name}</h3>
        <div className="troop-type">
          {getTipoIcon()} {tipo}
        </div>
      </div>

      <div className="troop-stats">
        <div className="stat-row">
          <div className="stat">
            <span className="stat-icon">⚔️</span>
            <span className="stat-value">{statistiche.attacco}</span>
            <span className="stat-label">Attacco</span>
          </div>
          <div className="stat">
            <span className="stat-icon">🛡️</span>
            <span className="stat-value">{statistiche.difesa}</span>
            <span className="stat-label">Difesa</span>
          </div>
        </div>
        <div className="stat-row">
          <div className="stat">
            <span className="stat-icon">⚡</span>
            <span className="stat-value">{statistiche.velocita}</span>
            <span className="stat-label">Velocità</span>
          </div>
          <div className="stat">
            <span className="stat-icon">📦</span>
            <span className="stat-value">{statistiche.carico}</span>
            <span className="stat-label">Carico</span>
          </div>
        </div>
      </div>

      {abilitaSpeciali.length > 0 && (
        <div className="special-abilities">
          <h4>Abilità Speciali</h4>
          <ul>
            {abilitaSpeciali.map((abilita, index) => (
              <li key={index}>{abilita}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="troop-requirements">
        <h4>Costo di Reclutamento</h4>
        <div className="requirements-list">
          {costo.risorse && Object.entries(costo.risorse).map(([risorsa, quantita]) => (
            <div key={risorsa} className="requirement-item">
              <span className={`resource-icon ${risorsa}`}></span>
              {risorsa}: {quantita}
            </div>
          ))}
          {!costo.risorse && (
            <div className="requirement-item">
              <span>Costi non disponibili</span>
            </div>
          )}
          <div className="training-time">
            Tempo: {formatTime(costo.tempo)}
          </div>
        </div>
      </div>

      <div className="recruitment-section">
        <div className="quantity-selector">
          <label htmlFor={`quantity-${mercenary.id}`}>Quantità:</label>
          <input
            id={`quantity-${mercenary.id}`}
            type="number"
            min="1"
            max="10"
            value={recruitmentQuantity}
            onChange={(e) => setRecruitmentQuantity(parseInt(e.target.value) || 1)}
            disabled={isRecruiting}
          />
        </div>
        <button 
          className="recruit-button"
          onClick={handleRecruitment}
          disabled={isRecruiting}
        >
          {isRecruiting ? 'Reclutando...' : 'Recluta Mercenario'}
        </button>
      </div>
    </div>
  );
};

export default MercenaryCard;