import React, { useState } from 'react';
import TroopService from '../../services/troopService';
import './TroopCard.css';

const TroopCard = ({ troop, onTrainingUpdate }) => {
  const {
    id,
    name,
    tipo,
    statistiche = {},
    costo = { risorse: {}, tempo: 0 },
    abilitaSpeciali = [],
    quantita = 0,
    inAddestramento = 0
  } = troop || {};

  const [trainQuantity, setTrainQuantity] = useState(1);
  const [isTraining, setIsTraining] = useState(false);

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

  const handleTrainTroops = async () => {
    if (!id || trainQuantity <= 0) {
      alert('Seleziona una quantità valida');
      return;
    }

    setIsTraining(true);
    try {
      const result = await TroopService.trainTroops(id, trainQuantity);
      
      if (result.success) {
        alert(`Addestramento avviato per ${trainQuantity} ${name}!`);
        setTrainQuantity(1);
        
        // Notifica il componente padre per aggiornare i dati
        if (onTrainingUpdate) {
          onTrainingUpdate();
        }
      } else {
        alert(`Errore: ${result.error}`);
      }
    } catch (error) {
      console.error('Errore nell\'addestramento:', error);
      alert('Errore nell\'addestramento delle truppe');
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <div className="troop-card medieval-card">
      <div className="troop-header">
        <h3>{name}</h3>
        <div className="troop-type">
          {getTipoIcon()} {tipo}
        </div>
      </div>

      <div className="troop-stats">
        <div className="stat-row">
          <div className="stat">
            <span className="stat-icon">⚔️</span>
            <span className="stat-value">{statistiche.attacco || 0}</span>
            <span className="stat-label">Attacco</span>
          </div>
          <div className="stat">
            <span className="stat-icon">🛡️</span>
            <span className="stat-value">{statistiche.difesa || 0}</span>
            <span className="stat-label">Difesa</span>
          </div>
        </div>
        <div className="stat-row">
          <div className="stat">
            <span className="stat-icon">⚡</span>
            <span className="stat-value">{statistiche.velocita || 0}</span>
            <span className="stat-label">Velocità</span>
          </div>
          <div className="stat">
            <span className="stat-icon">📦</span>
            <span className="stat-value">{statistiche.carico || 0}</span>
            <span className="stat-label">Carico</span>
          </div>
        </div>
      </div>

      {abilitaSpeciali && abilitaSpeciali.length > 0 && (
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
        <h4>Costo di Addestramento</h4>
        <div className="requirements-list">
          {Object.entries(costo.risorse || {}).map(([risorsa, quantita]) => (
            <div key={risorsa} className="requirement-item">
              <span className={`resource-icon ${risorsa}`}></span>
              {risorsa}: {quantita}
            </div>
          ))}
          <div className="training-time">
            Tempo: {formatTime(costo.tempo || 0)}
          </div>
        </div>
      </div>

      <div className="troop-quantity">
        <div className="quantity-info">
          <span>Disponibili: {quantita}</span>
          {inAddestramento > 0 && (
            <span className="training">In Addestramento: {inAddestramento}</span>
          )}
        </div>
      </div>

      <div className="training-controls">
        <div className="quantity-selector">
          <label htmlFor={`quantity-${id}`}>Quantità:</label>
          <input
            id={`quantity-${id}`}
            type="number"
            min="1"
            max="10"
            value={trainQuantity}
            onChange={(e) => setTrainQuantity(parseInt(e.target.value) || 1)}
            className="quantity-input"
          />
        </div>
        <button 
          className="train-button"
          onClick={handleTrainTroops}
          disabled={isTraining}
        >
          {isTraining ? 'Addestrando...' : 'Addestra Truppe'}
        </button>
      </div>
    </div>
  );
};

export default TroopCard;