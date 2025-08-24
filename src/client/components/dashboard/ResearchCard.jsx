import React from 'react';
import './ResearchCard.css';

const ResearchCard = ({ research }) => {
  const {
    name,
    level = 0,
    maxLevel,
    description,
    effetti,
    costo,
    tempoRicerca,
    status = 'inactive'
  } = research;

  const getStatusColor = () => {
    switch (status) {
      case 'researching': return '#ffd700';
      case 'completed': return '#4CAF50';
      default: return '#666';
    }
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  return (
    <div className="research-card medieval-card">
      <div className="research-header">
        <h3>{name}</h3>
        <div className="research-level">
          Livello: {level}/{maxLevel}
        </div>
      </div>

      <div className="research-status" style={{ backgroundColor: getStatusColor() }}>
        {status === 'researching' ? 'In Ricerca' : status === 'completed' ? 'Completato' : 'Non Ricercato'}
      </div>

      <div className="research-description">
        {description}
      </div>

      <div className="research-effects">
        <h4>Effetti Magici</h4>
        <div className="effects-list">
          {Object.entries(effetti).map(([effetto, valore]) => (
            <div key={effetto} className="effect-item">
              <span className="effect-icon">✨</span>
              {effetto}: +{valore}%
            </div>
          ))}
        </div>
      </div>

      <div className="research-requirements">
        <h4>Requisiti</h4>
        <div className="requirements-list">
          {Object.entries(costo).map(([risorsa, quantita]) => (
            <div key={risorsa} className="requirement-item">
              <span className={`resource-icon ${risorsa}`}></span>
              {risorsa}: {quantita}
            </div>
          ))}
          <div className="research-time">
            Tempo: {formatTime(tempoRicerca)}
          </div>
        </div>
      </div>

      <button 
        className="research-button"
        disabled={status === 'researching' || level >= maxLevel}
      >
        {level >= maxLevel ? 'Ricerca Completata' : 'Ricerca'}
      </button>
    </div>
  );
};

export default ResearchCard;