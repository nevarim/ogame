import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './RaceSelection.css';

const RaceSelection = () => {
  const [races, setRaces] = useState([]);
  const [selectedRace, setSelectedRace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlayableRaces();
  }, []);

  const fetchPlayableRaces = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Token trovato:', !!token);
      
      const response = await fetch('http://localhost:3000/api/races/playable', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (response.ok) {
        const data = await response.json();
        // Parse JSON strings for modifiers
        const parsedRaces = data.map(race => ({
          ...race,
          resource_modifiers: typeof race.resource_modifiers === 'string' ? JSON.parse(race.resource_modifiers) : race.resource_modifiers || {},
          combat_modifiers: typeof race.combat_modifiers === 'string' ? JSON.parse(race.combat_modifiers) : race.combat_modifiers || {},
          traits: typeof race.traits === 'string' ? JSON.parse(race.traits) : race.traits || {}
        }));
        setRaces(parsedRaces);
      } else {
        setError('Errore nel caricamento delle razze');
      }
    } catch (err) {
      console.error('Errore nel caricamento delle razze:', err);
      setError(`Errore di connessione al server: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRaceSelect = (race) => {
    setSelectedRace(race);
  };

  const handleConfirmSelection = async () => {
    if (!selectedRace) {
      setError('Seleziona una razza prima di continuare');
      return;
    }

    try {
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:3000/api/races/player', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ raceId: selectedRace.id })
      });

      if (response.ok) {
        navigate('/dashboard');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Errore nell\'aggiornamento della razza');
      }
    } catch (err) {
      setError('Errore di connessione al server');
    }
  };

  if (loading) {
    return (
      <div className="race-selection-container">
        <div className="loading">Caricamento razze...</div>
      </div>
    );
  }

  return (
    <div className="race-selection-container">
      <div className="race-selection-box">
        <h1>Scegli la tua Razza</h1>
        <p className="selection-description">
          Seleziona la razza che determinerà le tue abilità, truppe e tecnologie disponibili nel gioco.
        </p>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="races-grid">
          {races.map((race) => (
            <div
              key={race.id}
              className={`race-card ${selectedRace?.id === race.id ? 'selected' : ''}`}
              onClick={() => handleRaceSelect(race)}
            >
              <h3>{race.name}</h3>
              <p className="race-description">{race.description}</p>
              
              {race.traits && (
                <div className="race-traits">
                  <h4>Caratteristiche:</h4>
                  <ul>
                    {Object.entries(race.traits).map(([key, value]) => (
                      <li key={key}>
                        <strong>{key}:</strong> {value}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {race.resource_modifiers && Object.keys(race.resource_modifiers).length > 0 && (
                <div className="race-modifiers">
                  <h4>Bonus Risorse:</h4>
                  <ul>
                    {Object.entries(race.resource_modifiers).map(([resource, modifier]) => (
                      <li key={resource}>
                        {resource}: +{modifier}%
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="selection-actions">
          <button
            className="confirm-button"
            onClick={handleConfirmSelection}
            disabled={!selectedRace}
          >
            Conferma Selezione
          </button>
        </div>
      </div>
    </div>
  );
};

export default RaceSelection;