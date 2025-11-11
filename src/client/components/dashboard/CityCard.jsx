import React, { useState } from 'react';
import './CityCard.css';

const CityCard = ({ city, onCityUpdate, onCityDelete }) => {
  const {
    id,
    name,
    type,
    coordinates_x,
    coordinates_y,
    population = 0,
    is_capital = false
  } = city || {};

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getCityTypeIcon = () => {
    switch (type) {
      case 'capital': return '👑';
      case 'fortress': return '🏰';
      case 'trade': return '🏪';
      case 'mining': return '⛏️';
      case 'agricultural': return '🌾';
      case 'magical': return '✨';
      default: return '🏘️';
    }
  };

  const getCityTypeLabel = () => {
    switch (type) {
      case 'capital': return 'Capitale';
      case 'fortress': return 'Fortezza';
      case 'trade': return 'Commerciale';
      case 'mining': return 'Mineraria';
      case 'agricultural': return 'Agricola';
      case 'magical': return 'Magica';
      default: return 'Città';
    }
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      setError('Il nome della città non può essere vuoto');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/api/cities/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: editName.trim() })
      });

      const data = await response.json();
      
      if (data.success) {
        setIsEditing(false);
        if (onCityUpdate) {
          onCityUpdate();
        }
      } else {
        setError(data.error || 'Errore nell\'aggiornamento della città');
      }
    } catch (error) {
      setError('Errore di connessione al server');
      console.error('Errore nell\'aggiornamento della città:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (is_capital) {
      setError('Non puoi eliminare la città capitale');
      return;
    }

    if (!window.confirm(`Sei sicuro di voler eliminare la città "${name}"?`)) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/api/cities/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        if (onCityDelete) {
          onCityDelete(id);
        }
      } else {
        setError(data.error || 'Errore nell\'eliminazione della città');
      }
    } catch (error) {
      setError('Errore di connessione al server');
      console.error('Errore nell\'eliminazione della città:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditName(name || '');
    setError('');
  };

  return (
    <div className={`city-card ${is_capital ? 'capital' : ''} ${loading ? 'loading' : ''}`}>
      <div className="city-header">
        <div className="city-type">
          <span className="city-icon">{getCityTypeIcon()}</span>
          <span className="city-type-label">{getCityTypeLabel()}</span>
        </div>
        {is_capital && <div className="capital-badge">Capitale</div>}
      </div>

      <div className="city-info">
        {isEditing ? (
          <div className="city-name-edit">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="city-name-input"
              placeholder="Nome della città"
              disabled={loading}
            />
            <div className="edit-buttons">
              <button 
                onClick={handleSaveEdit} 
                className="save-button"
                disabled={loading}
              >
                {loading ? '...' : '✓'}
              </button>
              <button 
                onClick={handleCancelEdit} 
                className="cancel-button"
                disabled={loading}
              >
                ✕
              </button>
            </div>
          </div>
        ) : (
          <h3 className="city-name" onClick={() => setIsEditing(true)}>
            {name}
          </h3>
        )}

        <div className="city-details">
          <div className="city-coordinates">
            <span className="coordinates-label">Coordinate:</span>
            <span className="coordinates-value">({coordinates_x}, {coordinates_y})</span>
          </div>
          <div className="city-population">
            <span className="population-label">Popolazione:</span>
            <span className="population-value">{population.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="city-error">
          {error}
        </div>
      )}

      <div className="city-actions">
        <button className="view-button" title="Visualizza città">
          👁️ Visualizza
        </button>
        {!is_capital && (
          <button 
            className="delete-button" 
            onClick={handleDelete}
            disabled={loading}
            title="Elimina città"
          >
            🗑️ Elimina
          </button>
        )}
      </div>
    </div>
  );
};

export default CityCard;