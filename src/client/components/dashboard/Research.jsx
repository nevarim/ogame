import React, { useState, useEffect } from 'react';
import ResearchService from '../../services/researchService.js';
import ResearchCard from './ResearchCard.jsx';
import './Research.css';

const Research = () => {
  const [availableResearches, setAvailableResearches] = useState([]);
  const [playerResearches, setPlayerResearches] = useState([]);
  const [currentResearch, setCurrentResearch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [error, setError] = useState(null);

  const categories = {
    all: 'Tutte',
    economia: 'Economia',
    militare: 'Militare',
    magia: 'Magia',
    difesa: 'Difesa'
  };

  useEffect(() => {
    loadResearchData();
    loadCurrentResearch();
    
    // Aggiorna i dati ogni 30 secondi
    const interval = setInterval(() => {
      loadCurrentResearch();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadResearchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [availableResponse, playerResponse] = await Promise.all([
        ResearchService.getAvailableResearches(),
        ResearchService.getPlayerResearches()
      ]);
      
      // Converti l'oggetto delle ricerche disponibili in un array piatto
      const availableArray = [];
      if (availableResponse.success && availableResponse.data) {
        Object.entries(availableResponse.data).forEach(([category, researches]) => {
          researches.forEach(research => {
            availableArray.push({
              ...research,
              category: category
            });
          });
        });
      }
      
      setAvailableResearches(availableArray);
      setPlayerResearches(playerResponse.success ? playerResponse.data : []);
    } catch (error) {
      console.error('Errore nel caricamento delle ricerche:', error);
      setError('Errore nel caricamento delle ricerche');
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentResearch = async () => {
    try {
      const progressResponse = await ResearchService.getResearchProgress();
      if (progressResponse.success && progressResponse.data && progressResponse.data.length > 0) {
        setCurrentResearch(progressResponse.data[0]);
      } else {
        setCurrentResearch(null);
      }
    } catch (error) {
      console.error('Errore nel caricamento della ricerca corrente:', error);
      setCurrentResearch(null);
    }
  };

  const handleResearchUpdate = () => {
    loadResearchData();
    loadCurrentResearch();
  };

  const mergeResearchData = () => {
    return availableResearches.map(research => {
      const playerResearch = playerResearches.find(pr => pr.research_id === research.id);
      return {
        ...research,
        level: playerResearch ? playerResearch.level : 0,
        status: playerResearch ? (playerResearch.is_researching ? 'researching' : 'completed') : 'inactive'
      };
    });
  };

  const getFilteredResearches = () => {
    const merged = mergeResearchData();
    if (selectedCategory === 'all') {
      return merged;
    }
    return merged.filter(research => research.category === selectedCategory);
  };

  const getResearchStats = () => {
    const merged = mergeResearchData();
    const total = merged.length;
    const completed = merged.filter(r => r.level > 0).length;
    const inProgress = merged.filter(r => r.status === 'researching').length;
    
    return { total, completed, inProgress };
  };

  if (loading) {
    return (
      <div className="research-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Caricamento ricerche...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="research-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadResearchData} className="retry-button">
            Riprova
          </button>
        </div>
      </div>
    );
  }

  const stats = getResearchStats();
  const filteredResearches = getFilteredResearches();

  return (
    <div className="research-container">
      <div className="research-header">
        <h2>🔬 Centro di Ricerca</h2>
        <div className="research-stats">
          <div className="stat-item">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Completate</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.inProgress}</span>
            <span className="stat-label">In Corso</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Totali</span>
          </div>
        </div>
      </div>

      {currentResearch && (
        <div className="current-research">
          <h3>🔬 Ricerca in Corso</h3>
          <div className="current-research-info">
            <span className="research-name">{currentResearch.name}</span>
            <div className="progress-container">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${currentResearch.progress}%` }}
                ></div>
              </div>
              <span className="progress-text">
                {Math.round(currentResearch.progress)}% - {currentResearch.timeRemaining}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="research-filters">
        <h3>Categorie</h3>
        <div className="category-buttons">
          {Object.entries(categories).map(([key, label]) => (
            <button
              key={key}
              className={`category-button ${selectedCategory === key ? 'active' : ''}`}
              onClick={() => setSelectedCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="research-grid">
        {filteredResearches.length > 0 ? (
          filteredResearches.map((research, index) => (
            <ResearchCard
              key={`${research.id}-${research.category}-${index}`}
              research={research}
              onResearchUpdate={handleResearchUpdate}
            />
          ))
        ) : (
          <div className="no-researches">
            <p>Nessuna ricerca disponibile per questa categoria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Research;