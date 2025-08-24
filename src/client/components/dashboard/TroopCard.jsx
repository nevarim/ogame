import React from 'react';
import './TroopCard.css';

const TroopCard = ({ troop }) => {
  const {
    name,
    tipo,
    statistiche,
    costo,
    abilitaSpeciali,
    quantita = 0,
    inAddestramento = 0
  } = troop;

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
        <h4>Costo di Addestramento</h4>
        <div className="requirements-list">
          {Object.entries(costo.risorse).map(([risorsa, quantita]) => (
            <div key={risorsa} className="requirement-item">
              <span className={`resource-icon ${risorsa}`}></span>
              {risorsa}: {quantita}
            </div>
          ))}
          <div className="training-time">
            Tempo: {formatTime(costo.tempo)}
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

      <button className="train-button">
        Addestra Truppe
      </button>
    </div>
  );
};

export default TroopCard;