import React, { useState, useEffect } from 'react';
import ResearchService from '../../services/researchService.js';
import './ResearchCard.css';

const ResearchCard = ({ research, onResearchUpdate }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [canStart, setCanStart] = useState(false);
  const [progress, setProgress] = useState(null);
  
  const {
    id,
    name,
    level = 0,
    maxLevel = 10,
    description,
    effects = {},
    requirements = {},
    researchTime,
    status = 'inactive',
    category
  } = research;

  useEffect(() => {
    checkCanStart();
    if (status === 'researching') {
      fetchProgress();
    }
  }, [research]);

  const checkCanStart = async () => {
    if (status === 'researching' || level >= maxLevel) {
      setCanStart(false);
      return;
    }
    
    try {
      const result = await ResearchService.canStartResearch(id);
      setCanStart(result.canStart);
    } catch (error) {
      console.error('Errore nel controllo prerequisiti:', error);
      setCanStart(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const progressData = await ResearchService.getResearchProgress();
      if (progressData && progressData.researchId === id) {
        setProgress(progressData);
      }
    } catch (error) {
      console.error('Errore nel recupero progresso:', error);
    }
  };

  const handleStartResearch = async () => {
    if (!canStart || isLoading) return;
    
    setIsLoading(true);
    try {
      await ResearchService.startResearch(id);
      if (onResearchUpdate) {
        onResearchUpdate();
      }
    } catch (error) {
      console.error('Errore nell\'avvio ricerca:', error);
      alert('Errore nell\'avvio della ricerca: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelResearch = async () => {
    if (status !== 'researching' || isLoading) return;
    
    if (!confirm('Sei sicuro di voler cancellare questa ricerca?')) return;
    
    setIsLoading(true);
    try {
      await ResearchService.cancelResearch(id);
      if (onResearchUpdate) {
        onResearchUpdate();
      }
    } catch (error) {
      console.error('Errore nella cancellazione ricerca:', error);
      alert('Errore nella cancellazione della ricerca: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'researching': return '#ffd700';
      case 'completed': return '#4CAF50';
      default: return '#666';
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSecs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSecs}s`;
    } else {
      return `${remainingSecs}s`;
    }
  };

  const getProgressPercentage = () => {
    if (!progress || !progress.totalTime) return 0;
    const elapsed = Date.now() - new Date(progress.startTime).getTime();
    const totalMs = progress.totalTime * 1000;
    return Math.min((elapsed / totalMs) * 100, 100);
  };

  const getRemainingTime = () => {
    if (!progress || !progress.totalTime) return 0;
    const elapsed = Math.floor((Date.now() - new Date(progress.startTime).getTime()) / 1000);
    return Math.max(progress.totalTime - elapsed, 0);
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

      {status === 'researching' && progress && (
        <div className="research-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${getProgressPercentage()}%` }}
            ></div>
          </div>
          <div className="progress-text">
            Tempo rimanente: {formatTime(getRemainingTime())}
          </div>
        </div>
      )}

      <div className="research-effects">
        <h4>Effetti</h4>
        <div className="effects-list">
          {Object.entries(effects).map(([effetto, valore]) => (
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
          {requirements.resources && Object.entries(requirements.resources).map(([risorsa, quantita]) => (
            <div key={risorsa} className="requirement-item">
              <span className={`resource-icon ${risorsa}`}></span>
              {risorsa}: {quantita}
            </div>
          ))}
          {requirements.buildings && Object.entries(requirements.buildings).map(([edificio, livello]) => (
            <div key={edificio} className="requirement-item">
              <span className="building-icon">🏛️</span>
              {edificio}: Livello {livello}
            </div>
          ))}
          {requirements.research && Object.entries(requirements.research).map(([ricerca, livello]) => (
            <div key={ricerca} className="requirement-item">
              <span className="research-icon">📚</span>
              {ricerca}: Livello {livello}
            </div>
          ))}
          <div className="research-time">
            Tempo: {formatTime(researchTime)}
          </div>
        </div>
      </div>

      <div className="research-actions">
        {status === 'researching' ? (
          <button 
            className="cancel-button"
            onClick={handleCancelResearch}
            disabled={isLoading}
          >
            {isLoading ? 'Cancellazione...' : 'Cancella Ricerca'}
          </button>
        ) : (
          <button 
            className="research-button"
            onClick={handleStartResearch}
            disabled={!canStart || isLoading || level >= maxLevel}
          >
            {isLoading ? 'Avvio...' : 
             level >= maxLevel ? 'Ricerca Completata' : 
             !canStart ? 'Prerequisiti Mancanti' : 'Inizia Ricerca'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ResearchCard;