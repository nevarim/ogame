import React from 'react';
import './BuildingCard.css';

const BuildingCard = ({ building }) => {
  const {
    name,
    level,
    maxLevel,
    description,
    resourceProduction,
    resourceStorage,
    requirements,
    buildTime,
    status
  } = building;

  const getStatusColor = () => {
    switch (status) {
      case 'building': return '#ffd700';
      case 'active': return '#4CAF50';
      default: return '#666';
    }
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  return (
    <div className="building-card medieval-card">
      <div className="building-header">
        <h3>{name}</h3>
        <div className="building-level">
          Livello: {level}/{maxLevel}
        </div>
      </div>

      <div className="building-status" style={{ backgroundColor: getStatusColor() }}>
        {status === 'building' ? 'In Costruzione' : status === 'active' ? 'Attivo' : 'Inattivo'}
      </div>

      <div className="building-description">
        {description}
      </div>

      <div className="building-stats">
        {resourceProduction && Object.entries(resourceProduction).length > 0 && (
          <div className="stat-section">
            <h4>Produzione</h4>
            {Object.entries(resourceProduction).map(([resource, amount]) => (
              <div key={resource} className="stat-item">
                <span className={`resource-icon ${resource}`}></span>
                {resource}: +{amount}/h
              </div>
            ))}
          </div>
        )}

        {resourceStorage && Object.entries(resourceStorage).length > 0 && (
          <div className="stat-section">
            <h4>Magazzino</h4>
            {Object.entries(resourceStorage).map(([resource, amount]) => (
              <div key={resource} className="stat-item">
                <span className={`resource-icon ${resource}`}></span>
                {resource}: {amount}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="building-requirements">
        <h4>Requisiti</h4>
        <div className="requirements-list">
          {requirements && requirements.resources && Object.entries(requirements.resources).map(([resource, amount]) => (
            <div key={resource} className="requirement-item">
              <span className={`resource-icon ${resource}`}></span>
              {resource}: {amount}
            </div>
          ))}
          <div className="build-time">
            Tempo: {formatTime(buildTime)}
          </div>
        </div>
      </div>

      <button 
        className="upgrade-button"
        disabled={status === 'building' || level >= maxLevel}
      >
        {level >= maxLevel ? 'Livello Massimo' : 'Potenzia'}
      </button>
    </div>
  );
};

export default BuildingCard;