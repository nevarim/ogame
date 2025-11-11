import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import './CreatureGallery.css';

const CreatureGallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [filter, setFilter] = useState('all'); // all, completato, errore
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCreatureImages();
  }, []);

  const loadCreatureImages = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Chiamata API per ottenere tutte le immagini generate
      const response = await adminService.getCreatureImages();
      
      if (response.success) {
        setImages(response.data || []);
      } else {
        setError('Errore nel caricamento delle immagini');
      }
    } catch (err) {
      console.error('Errore caricamento galleria:', err);
      setError('Errore di connessione al server');
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async (imageId) => {
    if (!window.confirm('Sei sicuro di voler eliminare questa immagine?')) {
      return;
    }

    try {
      const response = await adminService.deleteCreatureImage(imageId);
      
      if (response.success) {
        setImages(images.filter(img => img.id !== imageId));
        setSelectedImage(null);
      } else {
        setError('Errore nell\'eliminazione dell\'immagine');
      }
    } catch (err) {
      console.error('Errore eliminazione immagine:', err);
      setError('Errore di connessione al server');
    }
  };

  const regenerateImage = async (imageId) => {
    try {
      const response = await adminService.regenerateCreatureImage(imageId);
      
      if (response.success) {
        // Aggiorna l'immagine nella lista
        const updatedImages = images.map(img => 
          img.id === imageId ? { ...img, stato: 'in_generazione' } : img
        );
        setImages(updatedImages);
        
        // Ricarica la galleria dopo un po' per vedere il risultato
        setTimeout(() => {
          loadCreatureImages();
        }, 3000);
      } else {
        setError('Errore nella rigenerazione dell\'immagine');
      }
    } catch (err) {
      console.error('Errore rigenerazione immagine:', err);
      setError('Errore di connessione al server');
    }
  };

  const filteredImages = images.filter(image => {
    const matchesFilter = filter === 'all' || image.stato === filter;
    const matchesSearch = searchTerm === '' || 
      image.promptUsato?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      image.modelloIA?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (stato) => {
    const statusMap = {
      'completato': { class: 'success', text: 'Completato' },
      'in_generazione': { class: 'warning', text: 'In Generazione' },
      'errore': { class: 'error', text: 'Errore' }
    };
    
    const status = statusMap[stato] || { class: 'default', text: stato };
    
    return (
      <span className={`status-badge ${status.class}`}>
        {status.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="creature-gallery">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Caricamento galleria...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="creature-gallery">
      <div className="gallery-header">
        <h2>🖼️ Galleria Creature AI</h2>
        <p>Visualizza e gestisci tutte le immagini generate dall'AI</p>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️ {error}</span>
          <button onClick={() => setError('')}>✕</button>
        </div>
      )}

      <div className="gallery-controls">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Cerca per prompt o modello AI..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-buttons">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            Tutte ({images.length})
          </button>
          <button 
            className={filter === 'completato' ? 'active' : ''}
            onClick={() => setFilter('completato')}
          >
            Completate ({images.filter(img => img.stato === 'completato').length})
          </button>
          <button 
            className={filter === 'in_generazione' ? 'active' : ''}
            onClick={() => setFilter('in_generazione')}
          >
            In Generazione ({images.filter(img => img.stato === 'in_generazione').length})
          </button>
          <button 
            className={filter === 'errore' ? 'active' : ''}
            onClick={() => setFilter('errore')}
          >
            Errori ({images.filter(img => img.stato === 'errore').length})
          </button>
        </div>
        
        <button className="refresh-btn" onClick={loadCreatureImages}>
          🔄 Aggiorna
        </button>
      </div>

      <div className="gallery-grid">
        {filteredImages.length === 0 ? (
          <div className="empty-state">
            <p>📭 Nessuna immagine trovata</p>
            <small>Le immagini generate appariranno qui</small>
          </div>
        ) : (
          filteredImages.map(image => (
            <div key={image.id} className="gallery-item">
              <div className="image-container">
                {image.imageUrl && image.stato === 'completato' ? (
                  <img 
                    src={image.imageUrl} 
                    alt="Creatura generata"
                    onClick={() => setSelectedImage(image)}
                  />
                ) : (
                  <div className="placeholder">
                    {image.stato === 'in_generazione' ? '⏳' : '❌'}
                  </div>
                )}
                
                <div className="image-overlay">
                  {getStatusBadge(image.stato)}
                  <div className="image-actions">
                    <button 
                      onClick={() => setSelectedImage(image)}
                      title="Visualizza dettagli"
                    >
                      👁️
                    </button>
                    {image.stato === 'completato' && (
                      <button 
                        onClick={() => regenerateImage(image.id)}
                        title="Rigenera immagine"
                      >
                        🔄
                      </button>
                    )}
                    <button 
                      onClick={() => deleteImage(image.id)}
                      title="Elimina immagine"
                      className="delete-btn"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="image-info">
                <div className="model-info">
                  <strong>{image.modelloIA || 'N/A'}</strong>
                </div>
                <div className="date-info">
                  {new Date(image.dataGenerazione).toLocaleDateString('it-IT')}
                </div>
                <div className="prompt-preview">
                  {image.promptUsato?.substring(0, 50)}...
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal per visualizzazione dettagli */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Dettagli Immagine</h3>
              <button onClick={() => setSelectedImage(null)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="modal-image">
                {selectedImage.imageUrl && selectedImage.stato === 'completato' ? (
                  <img src={selectedImage.imageUrl} alt="Creatura generata" />
                ) : (
                  <div className="placeholder-large">
                    {selectedImage.stato === 'in_generazione' ? '⏳ Generazione in corso...' : '❌ Errore nella generazione'}
                  </div>
                )}
              </div>
              
              <div className="modal-details">
                <div className="detail-row">
                  <strong>Stato:</strong> {getStatusBadge(selectedImage.stato)}
                </div>
                <div className="detail-row">
                  <strong>Modello AI:</strong> {selectedImage.modelloIA}
                </div>
                <div className="detail-row">
                  <strong>Data Generazione:</strong> {new Date(selectedImage.dataGenerazione).toLocaleString('it-IT')}
                </div>
                <div className="detail-row">
                  <strong>Prompt Utilizzato:</strong>
                  <div className="prompt-text">{selectedImage.promptUsato}</div>
                </div>
                {selectedImage.parametriGenerazione && Object.keys(selectedImage.parametriGenerazione).length > 0 && (
                  <div className="detail-row">
                    <strong>Parametri:</strong>
                    <pre>{JSON.stringify(selectedImage.parametriGenerazione, null, 2)}</pre>
                  </div>
                )}
                {selectedImage.metadati && Object.keys(selectedImage.metadati).length > 0 && (
                  <div className="detail-row">
                    <strong>Metadati:</strong>
                    <pre>{JSON.stringify(selectedImage.metadati, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-actions">
              {selectedImage.stato === 'completato' && (
                <button 
                  onClick={() => regenerateImage(selectedImage.id)}
                  className="regenerate-btn"
                >
                  🔄 Rigenera
                </button>
              )}
              <button 
                onClick={() => deleteImage(selectedImage.id)}
                className="delete-btn"
              >
                🗑️ Elimina
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatureGallery;