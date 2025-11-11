import React, { useState, useEffect } from 'react';
import TroopService from '../../services/troopService';
import './TrainingQueue.css';

const TrainingQueue = () => {
  const [trainingQueue, setTrainingQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrainingQueue();
    
    // Aggiorna la coda ogni 30 secondi
    const interval = setInterval(loadTrainingQueue, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadTrainingQueue = async () => {
    try {
      const result = await TroopService.getTrainingQueue();
      if (result.success) {
        setTrainingQueue(result.data?.queue || []);
      } else {
        console.error('Errore nel caricamento della coda:', result.error);
      }
    } catch (error) {
      console.error('Errore nel caricamento della coda di addestramento:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelTraining = async (trainingId, quantity) => {
    try {
      const result = await TroopService.cancelTraining(trainingId, quantity);
      if (result.success) {
        alert('Addestramento cancellato con successo!');
        loadTrainingQueue(); // Ricarica la coda
      } else {
        alert(`Errore: ${result.error}`);
      }
    } catch (error) {
      console.error('Errore nella cancellazione:', error);
      alert('Errore nella cancellazione dell\'addestramento');
    }
  };

  const formatTimeRemaining = (timeRemaining) => {
    if (!timeRemaining || timeRemaining <= 0) return 'Completato';
    
    const hours = Math.floor(timeRemaining / 3600000);
    const minutes = Math.floor((timeRemaining % 3600000) / 60000);
    const seconds = Math.floor((timeRemaining % 60000) / 1000);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getProgressPercentage = (progress) => {
    return Math.min(Math.max(progress || 0, 0), 100);
  };

  if (loading) {
    return (
      <div className="training-queue">
        <h3>Coda di Addestramento</h3>
        <div className="loading">Caricamento...</div>
      </div>
    );
  }

  return (
    <div className="training-queue">
      <h3>Coda di Addestramento</h3>
      
      {trainingQueue.length === 0 ? (
        <div className="no-training">
          <p>Nessun addestramento in corso</p>
        </div>
      ) : (
        <div className="queue-list">
          {trainingQueue.map((item, index) => (
            <div key={item.id || index} className="queue-item">
              <div className="troop-info">
                <h4>{item.troop?.name || 'Truppa Sconosciuta'}</h4>
                <span className="quantity">Quantità: {item.quantity}</span>
              </div>
              
              <div className="progress-section">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${getProgressPercentage(item.progress)}%` }}
                  ></div>
                </div>
                <div className="time-info">
                  <span className="time-remaining">
                    {formatTimeRemaining(item.timeRemaining)}
                  </span>
                  <span className="progress-text">
                    {Math.round(getProgressPercentage(item.progress))}%
                  </span>
                </div>
              </div>
              
              <div className="queue-actions">
                <button 
                  className="cancel-button"
                  onClick={() => handleCancelTraining(item.id, item.quantity)}
                  title="Cancella addestramento"
                >
                  ❌
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TrainingQueue;