import React, { useState, useEffect } from 'react';
import CityCard from './CityCard';
import './CityManagement.css';

const CityManagement = () => {
  const [cities, setCities] = useState([]);
  const [cityStats, setCityStats] = useState({
    totalCities: 0,
    totalPopulation: 0,
    capitalCity: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCity, setNewCity] = useState({
    name: '',
    type: 'fortress',
    coordinates_x: '',
    coordinates_y: ''
  });
  const [creating, setCreating] = useState(false);

  const cityTypes = [
    { value: 'fortress', label: 'Fortezza', icon: '🏰' },
    { value: 'trade', label: 'Commerciale', icon: '🏪' },
    { value: 'mining', label: 'Mineraria', icon: '⛏️' },
    { value: 'agricultural', label: 'Agricola', icon: '🌾' },
    { value: 'magical', label: 'Magica', icon: '✨' }
  ];

  useEffect(() => {
    loadCities();
    loadCityStats();
  }, []);

  const loadCities = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/cities', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setCities(data.data || []);
      } else {
        setError(data.error || 'Errore nel caricamento delle città');
      }
    } catch (error) {
      setError('Errore di connessione al server');
      console.error('Errore nel caricamento delle città:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCityStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/cities/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setCityStats(data.data || {
          totalCities: 0,
          totalPopulation: 0,
          capitalCity: null
        });
      }
    } catch (error) {
      console.error('Errore nel caricamento delle statistiche:', error);
    }
  };

  const handleCreateCity = async (e) => {
    e.preventDefault();
    
    if (!newCity.name.trim()) {
      setError('Il nome della città è obbligatorio');
      return;
    }

    if (!newCity.coordinates_x || !newCity.coordinates_y) {
      setError('Le coordinate sono obbligatorie');
      return;
    }

    setCreating(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/cities', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newCity.name.trim(),
          type: newCity.type,
          coordinates_x: parseInt(newCity.coordinates_x),
          coordinates_y: parseInt(newCity.coordinates_y)
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setShowCreateForm(false);
        setNewCity({
          name: '',
          type: 'fortress',
          coordinates_x: '',
          coordinates_y: ''
        });
        await loadCities();
        await loadCityStats();
      } else {
        setError(data.error || 'Errore nella creazione della città');
      }
    } catch (error) {
      setError('Errore di connessione al server');
      console.error('Errore nella creazione della città:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleCityUpdate = async () => {
    await loadCities();
    await loadCityStats();
  };

  const handleCityDelete = async (cityId) => {
    setCities(prevCities => prevCities.filter(city => city.id !== cityId));
    await loadCityStats();
  };

  const handleInputChange = (field, value) => {
    setNewCity(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <div className="city-management loading">
        <div className="loading-spinner">Caricamento città...</div>
      </div>
    );
  }

  return (
    <div className="city-management">
      <div className="city-management-header">
        <h2>Gestione Città del Regno</h2>
        <div className="city-stats">
          <div className="stat-item">
            <span className="stat-label">Città Totali:</span>
            <span className="stat-value">{cityStats.totalCities}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Popolazione Totale:</span>
            <span className="stat-value">{cityStats.totalPopulation.toLocaleString()}</span>
          </div>
          {cityStats.capitalCity && (
            <div className="stat-item capital">
              <span className="stat-label">Capitale:</span>
              <span className="stat-value">👑 {cityStats.capitalCity}</span>
            </div>
          )}
        </div>
      </div>

      <div className="city-actions-bar">
        <button 
          className="create-city-button"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? '✕ Annulla' : '+ Nuova Città'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-city-form">
          <h3>Crea Nuova Città</h3>
          <form onSubmit={handleCreateCity}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cityName">Nome Città:</label>
                <input
                  id="cityName"
                  type="text"
                  value={newCity.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Nome della nuova città"
                  disabled={creating}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="cityType">Tipo Città:</label>
                <select
                  id="cityType"
                  value={newCity.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  disabled={creating}
                >
                  {cityTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="coordX">Coordinata X:</label>
                <input
                  id="coordX"
                  type="number"
                  value={newCity.coordinates_x}
                  onChange={(e) => handleInputChange('coordinates_x', e.target.value)}
                  placeholder="0"
                  disabled={creating}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="coordY">Coordinata Y:</label>
                <input
                  id="coordY"
                  type="number"
                  value={newCity.coordinates_y}
                  onChange={(e) => handleInputChange('coordinates_y', e.target.value)}
                  placeholder="0"
                  disabled={creating}
                  required
                />
              </div>
            </div>
            <div className="form-actions">
              <button 
                type="submit" 
                className="submit-button"
                disabled={creating}
              >
                {creating ? 'Creazione...' : '🏗️ Crea Città'}
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="cities-grid">
        {cities.length > 0 ? (
          cities.map(city => (
            <CityCard 
              key={city.id} 
              city={city} 
              onCityUpdate={handleCityUpdate}
              onCityDelete={handleCityDelete}
            />
          ))
        ) : (
          <div className="no-cities">
            <div className="no-cities-icon">🏘️</div>
            <h3>Nessuna Città Trovata</h3>
            <p>Non hai ancora città nel tuo regno. Crea la tua prima città per iniziare!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CityManagement;