import React from 'react';
import './MagicalBeastCard.css';

const MagicalBeastCard = ({ magicalBeast }) => {
  const {
    name,
    description,
    type,
    power_level,
    combat_stats = {},
    magical_abilities = {},
    resource_cost = {},
    maintenance_cost = {},
    summon_time = 0,
    duration = 0,
    quantity = 0,
    in_summoning = 0
  } = magicalBeast || {};

  const getTypeIcon = () => {
    switch (type) {
      case 'elemental': return '🔥';
      case 'spirit': return '👻';
      case 'beast': return '🐺';
      case 'dragon': return '🐉';
      case 'undead': return '💀';
      case 'celestial': return '⭐';
      default: return '✨';
    }
  };

  const getPowerLevelColor = () => {
    if (power_level <= 3) return '#4CAF50'; // Verde per livello basso
    if (power_level <= 6) return '#FF9800'; // Arancione per livello medio
    return '#F44336'; // Rosso per livello alto
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatResources = (resources) => {
    return Object.entries(resources || {})
      .map(([resource, amount]) => `${amount} ${resource}`)
      .join(', ');
  };

  return (
    <div className="magical-beast-card medieval-card">
      <div className="beast-header">
        <h3>{name}</h3>
        <div className="beast-type">
          {getTypeIcon()} {type}
        </div>
        <div 
          className="power-level"
          style={{ color: getPowerLevelColor() }}
        >
          Livello {power_level}
        </div>
      </div>

      <div className="beast-description">
        <p>{description}</p>
      </div>

      <div className="beast-stats">
        <div className="stat-row">
          <div className="stat">
            <span className="stat-icon">⚔️</span>
            <span className="stat-value">{combat_stats.attack || 0}</span>
            <span className="stat-label">Attacco</span>
          </div>
          <div className="stat">
            <span className="stat-icon">🛡️</span>
            <span className="stat-value">{combat_stats.defense || 0}</span>
            <span className="stat-label">Difesa</span>
          </div>
          <div className="stat">
            <span className="stat-icon">💨</span>
            <span className="stat-value">{combat_stats.speed || 0}</span>
            <span className="stat-label">Velocità</span>
          </div>
          <div className="stat">
            <span className="stat-icon">❤️</span>
            <span className="stat-value">{combat_stats.health || 0}</span>
            <span className="stat-label">Salute</span>
          </div>
        </div>
      </div>

      {magical_abilities && Object.keys(magical_abilities).length > 0 && (
        <div className="magical-abilities">
          <h4>Abilità Magiche:</h4>
          <ul>
            {Object.entries(magical_abilities).map(([ability, value], index) => (
              <li key={index}>{ability.replace(/_/g, ' ')}: {value ? '✓' : '✗'}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="beast-costs">
        <div className="cost-section">
          <h4>Costo Evocazione:</h4>
          <p>{formatResources(resource_cost) || 'Nessun costo'}</p>
        </div>
        {maintenance_cost && Object.keys(maintenance_cost).length > 0 && (
          <div className="cost-section">
            <h4>Costo Mantenimento:</h4>
            <p>{formatResources(maintenance_cost)}</p>
          </div>
        )}
      </div>

      <div className="beast-timing">
        <div className="timing-info">
          <span className="timing-label">Tempo Evocazione:</span>
          <span className="timing-value">{formatTime(summon_time)}</span>
        </div>
        {duration > 0 && (
          <div className="timing-info">
            <span className="timing-label">Durata:</span>
            <span className="timing-value">{formatTime(duration)}</span>
          </div>
        )}
      </div>

      <div className="beast-quantity">
        <div className="quantity-info">
          <span className="quantity-label">Posseduti:</span>
          <span className="quantity-value">{quantity}</span>
        </div>
        {in_summoning > 0 && (
          <div className="quantity-info">
            <span className="quantity-label">In Evocazione:</span>
            <span className="quantity-value">{in_summoning}</span>
          </div>
        )}
      </div>

      <div className="beast-actions">
        <button className="summon-btn medieval-btn">
          Evoca
        </button>
      </div>
    </div>
  );
};

export default MagicalBeastCard;