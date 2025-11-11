import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';

const GameConfig = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('races');
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const data = await adminService.getGameConfig();
      setConfig(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (item, type) => {
    setEditingItem({ ...item, type });
    setEditForm({ ...item });
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    try {
      const { type, id } = editingItem;
      
      switch (type) {
        case 'race':
          await adminService.updateRaceConfig(id, editForm);
          setConfig(prev => ({
            ...prev,
            races: prev.races.map(race => 
              race.id === id ? { ...race, ...editForm } : race
            )
          }));
          break;
        case 'building':
          await adminService.updateBuildingConfig(id, editForm);
          setConfig(prev => ({
            ...prev,
            buildings: prev.buildings.map(building => 
              building.id === id ? { ...building, ...editForm } : building
            )
          }));
          break;
        case 'troop':
          await adminService.updateTroopConfig(id, editForm);
          setConfig(prev => ({
            ...prev,
            troops: prev.troops.map(troop => 
              troop.id === id ? { ...troop, ...editForm } : troop
            )
          }));
          break;
      }
      
      setEditingItem(null);
      setEditForm({});
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFormChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const sections = [
    { id: 'races', label: 'Razze', icon: '🏰', data: config?.races || [] },
    { id: 'buildings', label: 'Edifici', icon: '🏗️', data: config?.buildings || [] },
    { id: 'troops', label: 'Truppe', icon: '⚔️', data: config?.troops || [] },
    { id: 'research', label: 'Ricerche', icon: '🔬', data: config?.researches || [] },
    { id: 'resources', label: 'Risorse', icon: '💎', data: config?.resources || [] }
  ];

  const renderEditForm = () => {
    if (!editingItem) return null;

    const { type } = editingItem;
    
    return (
      <div className="edit-modal">
        <div className="edit-form">
          <h3>✏️ Modifica {type === 'race' ? 'Razza' : type === 'building' ? 'Edificio' : 'Truppa'}</h3>
          
          <div className="form-group">
            <label>Nome:</label>
            <input
              type="text"
              className="admin-input"
              value={editForm.name || ''}
              onChange={(e) => handleFormChange('name', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label>Descrizione:</label>
            <textarea
              className="admin-input"
              value={editForm.description || ''}
              onChange={(e) => handleFormChange('description', e.target.value)}
              rows={3}
            />
          </div>
          
          {type === 'troop' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label>Attacco:</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={editForm.attack || 0}
                    onChange={(e) => handleFormChange('attack', parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Difesa:</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={editForm.defense || 0}
                    onChange={(e) => handleFormChange('defense', parseInt(e.target.value))}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Velocità:</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={editForm.speed || 0}
                    onChange={(e) => handleFormChange('speed', parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Capacità:</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={editForm.capacity || 0}
                    onChange={(e) => handleFormChange('capacity', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </>
          )}
          
          <div className="form-actions">
            <button className="admin-button success" onClick={saveEdit}>
              💾 Salva
            </button>
            <button className="admin-button" onClick={cancelEdit}>
              ❌ Annulla
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderConfigSection = (section) => {
    return (
      <div className="config-section">
        <h3>{section.icon} {section.label} ({section.data.length})</h3>
        
        <div className="config-grid">
          {section.data.map(item => (
            <div key={item.id} className="config-item">
              <div className="item-header">
                <h4>{item.name}</h4>
                {['races', 'buildings', 'troops'].includes(section.id) && (
                  <button 
                    className="admin-button"
                    onClick={() => startEdit(item, section.id.slice(0, -1))}
                  >
                    ✏️
                  </button>
                )}
              </div>
              
              <p className="item-description">{item.description}</p>
              
              {section.id === 'troops' && (
                <div className="troop-stats">
                  <div className="stat">⚔️ {item.attack}</div>
                  <div className="stat">🛡️ {item.defense}</div>
                  <div className="stat">💨 {item.speed}</div>
                  <div className="stat">📦 {item.capacity}</div>
                </div>
              )}
              
              {section.id === 'races' && (
                <div className="race-info">
                  <div className="race-bonus">Bonus: {item.bonus_description || 'Nessuno'}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return <div className="admin-loading">Caricamento configurazione...</div>;
  }

  if (error) {
    return (
      <div className="admin-card">
        <h3>❌ Errore</h3>
        <p>{error}</p>
        <button className="admin-button" onClick={loadConfig}>
          🔄 Riprova
        </button>
      </div>
    );
  }

  const activeData = sections.find(s => s.id === activeSection);

  return (
    <div className="game-config">
      <div className="config-header">
        <h2>⚙️ Configurazione Gioco</h2>
        <button className="admin-button" onClick={loadConfig}>
          🔄 Aggiorna
        </button>
      </div>

      <div className="config-tabs">
        {sections.map(section => (
          <button
            key={section.id}
            className={`config-tab ${activeSection === section.id ? 'active' : ''}`}
            onClick={() => setActiveSection(section.id)}
          >
            {section.icon} {section.label}
          </button>
        ))}
      </div>

      <div className="config-content">
        <div className="admin-card">
          {activeData && renderConfigSection(activeData)}
        </div>
      </div>

      {renderEditForm()}

      <style jsx>{`
        .game-config {
          width: 100%;
        }

        .config-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .config-header h2 {
          margin: 0;
          color: white;
          font-size: 1.8rem;
        }

        .config-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }

        .config-tab {
          padding: 10px 15px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .config-tab:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .config-tab.active {
          background: rgba(255, 255, 255, 0.3);
          border-color: rgba(255, 255, 255, 0.5);
        }

        .config-section h3 {
          margin-top: 0;
          color: white;
          font-size: 1.4rem;
          margin-bottom: 20px;
        }

        .config-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }

        .config-item {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          padding: 15px;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .item-header h4 {
          margin: 0;
          color: white;
          font-size: 1.1rem;
        }

        .item-description {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.9rem;
          margin-bottom: 10px;
          line-height: 1.4;
        }

        .troop-stats {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .stat {
          background: rgba(255, 255, 255, 0.1);
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 0.8rem;
          color: white;
        }

        .race-info {
          margin-top: 10px;
        }

        .race-bonus {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.9rem;
          font-style: italic;
        }

        .edit-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }

        .edit-form {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 30px;
          border-radius: 15px;
          width: 90%;
          max-width: 500px;
          max-height: 80vh;
          overflow-y: auto;
        }

        .edit-form h3 {
          margin-top: 0;
          color: white;
          text-align: center;
        }

        .form-group {
          margin-bottom: 15px;
        }

        .form-group label {
          display: block;
          margin-bottom: 5px;
          color: white;
          font-weight: 500;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: center;
          margin-top: 20px;
        }

        @media (max-width: 768px) {
          .config-header {
            flex-direction: column;
            gap: 15px;
            text-align: center;
          }
          
          .config-tabs {
            justify-content: center;
          }
          
          .config-grid {
            grid-template-columns: 1fr;
          }
          
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default GameConfig;