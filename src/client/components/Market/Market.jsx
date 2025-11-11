import React, { useState, useEffect } from 'react';
import './Market.css';

const Market = () => {
  const [activeTab, setActiveTab] = useState('browse');
  const [offers, setOffers] = useState([]);
  const [myOffers, setMyOffers] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    resource_id: '',
    limit: 20,
    offset: 0
  });
  
  // Form per creare nuova offerta
  const [newOffer, setNewOffer] = useState({
    offer_type: 'resource',
    offered_resource_id: '',
    offered_quantity: '',
    requested_resource_id: '',
    requested_quantity: '',
    description: '',
    expires_at: ''
  });
  
  const resourceTypes = [
    { id: 1, name: 'Oro', type: 'currency' },
    { id: 2, name: 'Legno', type: 'material' },
    { id: 3, name: 'Pietra', type: 'material' },
    { id: 4, name: 'Ferro', type: 'material' },
    { id: 5, name: 'Gemme', type: 'precious' },
    { id: 6, name: 'Cibo', type: 'consumable' }
  ];
  
  useEffect(() => {
    if (activeTab === 'browse') {
      fetchOffers();
    } else if (activeTab === 'my-offers') {
      fetchMyOffers();
    } else if (activeTab === 'statistics') {
      fetchStatistics();
    }
  }, [activeTab, filters]);
  
  const fetchOffers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });
      
      const response = await fetch(`/api/market/offers?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setOffers(data.offers);
      } else {
        setError(data.message || 'Errore nel caricamento delle offerte');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nel fetch delle offerte:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchMyOffers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/market/my-offers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setMyOffers(data.offers);
      } else {
        setError(data.message || 'Errore nel caricamento delle tue offerte');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nel fetch delle mie offerte:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchStatistics = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/market/statistics', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setStatistics(data.statistics);
      } else {
        setError(data.message || 'Errore nel caricamento delle statistiche');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nel fetch delle statistiche:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const createOffer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/market/offers', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newOffer)
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Offerta creata con successo!');
        setNewOffer({
          offer_type: 'resource',
          offered_resource_id: '',
          offered_quantity: '',
          requested_resource_id: '',
          requested_quantity: '',
          description: '',
          expires_at: ''
        });
        if (activeTab === 'my-offers') {
          fetchMyOffers();
        }
      } else {
        setError(data.message || 'Errore nella creazione dell\'offerta');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nella creazione dell\'offerta:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const acceptOffer = async (offerId) => {
    if (!confirm('Sei sicuro di voler accettare questa offerta?')) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/market/offers/${offerId}/accept`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Offerta accettata con successo!');
        fetchOffers();
      } else {
        setError(data.message || 'Errore nell\'accettazione dell\'offerta');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nell\'accettazione dell\'offerta:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const cancelOffer = async (offerId) => {
    if (!confirm('Sei sicuro di voler cancellare questa offerta?')) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/market/offers/${offerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Offerta cancellata con successo!');
        fetchMyOffers();
      } else {
        setError(data.message || 'Errore nella cancellazione dell\'offerta');
      }
    } catch (err) {
      setError('Errore di connessione');
      console.error('Errore nella cancellazione dell\'offerta:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('it-IT');
  };
  
  const getResourceName = (resourceId) => {
    const resource = resourceTypes.find(r => r.id === parseInt(resourceId));
    return resource ? resource.name : 'Sconosciuto';
  };
  
  const renderOfferCard = (offer, isMyOffer = false) => {
    const isExpired = offer.expires_at && new Date(offer.expires_at) < new Date();
    
    return (
      <div key={offer.id} className={`offer-card ${isExpired ? 'expired' : ''}`}>
        <div className="offer-header">
          <span className="offer-type">{offer.offer_type}</span>
          <span className="offer-status">{offer.status}</span>
          {offer.estimatedValue && (
            <span className={`offer-value ${offer.estimatedValue.isGoodDeal ? 'good-deal' : ''}`}>
              Rapporto: {offer.estimatedValue.ratio.toFixed(2)}
            </span>
          )}
        </div>
        
        <div className="offer-content">
          <div className="offer-section">
            <h4>Offre:</h4>
            {offer.offered_resource_id && (
              <p>{offer.offered_quantity} {getResourceName(offer.offered_resource_id)}</p>
            )}
          </div>
          
          <div className="offer-arrow">⇄</div>
          
          <div className="offer-section">
            <h4>Richiede:</h4>
            {offer.requested_resource_id && (
              <p>{offer.requested_quantity} {getResourceName(offer.requested_resource_id)}</p>
            )}
          </div>
        </div>
        
        {offer.description && (
          <div className="offer-description">
            <p>{offer.description}</p>
          </div>
        )}
        
        <div className="offer-footer">
          <div className="offer-info">
            <span>Venditore: {offer.seller?.username || 'Sconosciuto'}</span>
            <span>Creata: {formatDate(offer.created_at)}</span>
            {offer.expires_at && (
              <span>Scade: {formatDate(offer.expires_at)}</span>
            )}
          </div>
          
          <div className="offer-actions">
            {isMyOffer ? (
              <button 
                onClick={() => cancelOffer(offer.id)}
                className="btn btn-danger"
                disabled={loading || offer.status !== 'active'}
              >
                Cancella
              </button>
            ) : (
              <button 
                onClick={() => acceptOffer(offer.id)}
                className="btn btn-primary"
                disabled={loading || offer.status !== 'active' || isExpired}
              >
                Accetta
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="market-container">
      <div className="market-header">
        <h1>Mercato</h1>
        <div className="market-tabs">
          <button 
            className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => setActiveTab('browse')}
          >
            Sfoglia Offerte
          </button>
          <button 
            className={`tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            Crea Offerta
          </button>
          <button 
            className={`tab ${activeTab === 'my-offers' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-offers')}
          >
            Le Mie Offerte
          </button>
          <button 
            className={`tab ${activeTab === 'statistics' ? 'active' : ''}`}
            onClick={() => setActiveTab('statistics')}
          >
            Statistiche
          </button>
        </div>
      </div>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      <div className="market-content">
        {activeTab === 'browse' && (
          <div className="browse-offers">
            <div className="filters">
              <select 
                value={filters.type} 
                onChange={(e) => setFilters({...filters, type: e.target.value})}
              >
                <option value="">Tutti i tipi</option>
                <option value="resource">Risorse</option>
                <option value="troop">Truppe</option>
                <option value="magical_beast">Bestie Magiche</option>
              </select>
              
              <select 
                value={filters.resource_id} 
                onChange={(e) => setFilters({...filters, resource_id: e.target.value})}
              >
                <option value="">Tutte le risorse</option>
                {resourceTypes.map(resource => (
                  <option key={resource.id} value={resource.id}>
                    {resource.name}
                  </option>
                ))}
              </select>
              
              <button onClick={fetchOffers} disabled={loading}>
                Aggiorna
              </button>
            </div>
            
            {loading ? (
              <div className="loading">Caricamento...</div>
            ) : (
              <div className="offers-grid">
                {offers.map(offer => renderOfferCard(offer))}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'create' && (
          <div className="create-offer">
            <form onSubmit={createOffer}>
              <div className="form-group">
                <label>Tipo Offerta:</label>
                <select 
                  value={newOffer.offer_type}
                  onChange={(e) => setNewOffer({...newOffer, offer_type: e.target.value})}
                  required
                >
                  <option value="resource">Risorsa</option>
                  <option value="troop">Truppa</option>
                  <option value="magical_beast">Bestia Magica</option>
                </select>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Risorsa Offerta:</label>
                  <select 
                    value={newOffer.offered_resource_id}
                    onChange={(e) => setNewOffer({...newOffer, offered_resource_id: e.target.value})}
                    required
                  >
                    <option value="">Seleziona risorsa</option>
                    {resourceTypes.map(resource => (
                      <option key={resource.id} value={resource.id}>
                        {resource.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Quantità Offerta:</label>
                  <input 
                    type="number"
                    value={newOffer.offered_quantity}
                    onChange={(e) => setNewOffer({...newOffer, offered_quantity: e.target.value})}
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Risorsa Richiesta:</label>
                  <select 
                    value={newOffer.requested_resource_id}
                    onChange={(e) => setNewOffer({...newOffer, requested_resource_id: e.target.value})}
                    required
                  >
                    <option value="">Seleziona risorsa</option>
                    {resourceTypes.map(resource => (
                      <option key={resource.id} value={resource.id}>
                        {resource.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Quantità Richiesta:</label>
                  <input 
                    type="number"
                    value={newOffer.requested_quantity}
                    onChange={(e) => setNewOffer({...newOffer, requested_quantity: e.target.value})}
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Descrizione (opzionale):</label>
                <textarea 
                  value={newOffer.description}
                  onChange={(e) => setNewOffer({...newOffer, description: e.target.value})}
                  placeholder="Descrivi la tua offerta..."
                />
              </div>
              
              <div className="form-group">
                <label>Scadenza (opzionale):</label>
                <input 
                  type="datetime-local"
                  value={newOffer.expires_at}
                  onChange={(e) => setNewOffer({...newOffer, expires_at: e.target.value})}
                />
              </div>
              
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creazione...' : 'Crea Offerta'}
              </button>
            </form>
          </div>
        )}
        
        {activeTab === 'my-offers' && (
          <div className="my-offers">
            {loading ? (
              <div className="loading">Caricamento...</div>
            ) : (
              <div className="offers-grid">
                {myOffers.map(offer => renderOfferCard(offer, true))}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'statistics' && (
          <div className="statistics">
            {loading ? (
              <div className="loading">Caricamento...</div>
            ) : statistics ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Offerte Attive</h3>
                  <p className="stat-number">{statistics.activeOffers}</p>
                </div>
                <div className="stat-card">
                  <h3>Offerte Completate Oggi</h3>
                  <p className="stat-number">{statistics.completedTodayOffers}</p>
                </div>
                <div className="stat-card">
                  <h3>Transazioni Oggi</h3>
                  <p className="stat-number">{statistics.completedTodayTransactions}</p>
                </div>
                <div className="stat-card">
                  <h3>Volume Settimanale</h3>
                  <div className="volume-breakdown">
                    {statistics.weeklyVolumeByType.map(volume => (
                      <p key={volume.transaction_type}>
                        {volume.transaction_type}: {volume.count}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>Nessuna statistica disponibile</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Market;