import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import troopService from '../../services/troopService';

const ImageGeneration = () => {
  const [troops, setTroops] = useState([]);
  const [selectedTroop, setSelectedTroop] = useState('');
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTroops();
  }, []);

  const loadTroops = async () => {
    try {
      const data = await troopService.getAllTroops();
      setTroops(data);
    } catch (err) {
      setError('Errore nel caricamento delle truppe');
    }
  };

  const generateImage = async () => {
    if (!selectedTroop || !prompt.trim()) {
      setError('Seleziona una truppa e inserisci un prompt');
      return;
    }

    try {
      setGenerating(true);
      setError(null);
      
      const result = await adminService.generateTroopImage(selectedTroop, prompt);
      
      setGeneratedImages(prev => [{
        id: Date.now(),
        troopId: selectedTroop,
        prompt: prompt,
        imageUrl: result.imageUrl,
        createdAt: new Date().toLocaleString('it-IT')
      }, ...prev]);
      
      setPrompt('');
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const getSelectedTroopName = () => {
    const troop = troops.find(t => t.id === parseInt(selectedTroop));
    return troop ? troop.name : '';
  };

  const generateAutoPrompt = () => {
    const troop = troops.find(t => t.id === parseInt(selectedTroop));
    if (!troop) return;

    const autoPrompt = `A detailed fantasy ${troop.name.toLowerCase()} warrior, epic fantasy art style, high quality digital painting, dramatic lighting, medieval fantasy setting, detailed armor and weapons, heroic pose`;
    setPrompt(autoPrompt);
  };

  return (
    <div className="image-generation">
      <div className="generation-header">
        <h2>🎨 Generazione Immagini AI</h2>
        <p>Crea immagini per le truppe utilizzando l'intelligenza artificiale</p>
      </div>

      {error && (
        <div className="admin-card error-card">
          <h3>❌ Errore</h3>
          <p>{error}</p>
        </div>
      )}

      <div className="generation-form">
        <div className="admin-card">
          <h3>🛡️ Genera Immagine Truppa</h3>
          
          <div className="form-group">
            <label>Seleziona Truppa:</label>
            <select 
              className="admin-input"
              value={selectedTroop}
              onChange={(e) => setSelectedTroop(e.target.value)}
            >
              <option value="">-- Seleziona una truppa --</option>
              {troops.map(troop => (
                <option key={troop.id} value={troop.id}>
                  {troop.name} (Razza: {troop.race_name})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Prompt per l'AI:</label>
            <div className="prompt-controls">
              <textarea
                className="admin-input prompt-textarea"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Descrivi come vuoi che appaia la truppa..."
                rows={4}
              />
              <button 
                className="admin-button"
                onClick={generateAutoPrompt}
                disabled={!selectedTroop}
              >
                ✨ Genera Prompt Automatico
              </button>
            </div>
          </div>

          <div className="form-actions">
            <button 
              className="admin-button success"
              onClick={generateImage}
              disabled={generating || !selectedTroop || !prompt.trim()}
            >
              {generating ? '🔄 Generando...' : '🎨 Genera Immagine'}
            </button>
          </div>
        </div>
      </div>

      <div className="generated-images">
        <div className="admin-card">
          <h3>🖼️ Immagini Generate ({generatedImages.length})</h3>
          
          {generatedImages.length === 0 ? (
            <p className="no-images">Nessuna immagine generata ancora. Inizia creando la tua prima immagine!</p>
          ) : (
            <div className="images-grid">
              {generatedImages.map(image => (
                <div key={image.id} className="image-card">
                  <div className="image-container">
                    <img 
                      src={image.imageUrl} 
                      alt={`Immagine generata per ${getSelectedTroopName()}`}
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltbWFnaW5lIG5vbiBkaXNwb25pYmlsZTwvdGV4dD48L3N2Zz4=';
                      }}
                    />
                  </div>
                  <div className="image-info">
                    <div className="image-title">
                      {troops.find(t => t.id === image.troopId)?.name || 'Truppa'}
                    </div>
                    <div className="image-prompt">{image.prompt}</div>
                    <div className="image-date">{image.createdAt}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .image-generation {
          width: 100%;
        }

        .generation-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .generation-header h2 {
          margin: 0 0 10px 0;
          color: white;
          font-size: 1.8rem;
        }

        .generation-header p {
          margin: 0;
          color: rgba(255, 255, 255, 0.8);
        }

        .error-card {
          background: rgba(231, 76, 60, 0.2);
          border-left: 4px solid #e74c3c;
          margin-bottom: 20px;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          color: white;
          font-weight: 500;
        }

        .prompt-controls {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .prompt-textarea {
          flex: 1;
          resize: vertical;
          min-height: 100px;
        }

        .form-actions {
          text-align: center;
        }

        .no-images {
          text-align: center;
          color: rgba(255, 255, 255, 0.6);
          font-style: italic;
          padding: 40px 20px;
        }

        .images-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .image-card {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          overflow: hidden;
          transition: transform 0.3s ease;
        }

        .image-card:hover {
          transform: translateY(-5px);
        }

        .image-container {
          width: 100%;
          height: 200px;
          overflow: hidden;
        }

        .image-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-info {
          padding: 15px;
        }

        .image-title {
          font-weight: bold;
          color: white;
          margin-bottom: 8px;
          font-size: 1.1rem;
        }

        .image-prompt {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.9rem;
          margin-bottom: 8px;
          line-height: 1.4;
        }

        .image-date {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.8rem;
        }

        @media (max-width: 768px) {
          .prompt-controls {
            flex-direction: column;
          }
          
          .images-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default ImageGeneration;