import React, { useState, useEffect } from 'react';
import allianceService from '../../services/allianceService';
import './AllianceManager.css';

const AllianceManager = () => {
  const [activeTab, setActiveTab] = useState('browse');
  const [alliances, setAlliances] = useState([]);
  const [playerAlliance, setPlayerAlliance] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Form states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    tag: '',
    description: '',
    is_open: true,
    max_members: 50,
    required_level: 1
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (activeTab === 'browse') {
      loadAlliances();
    }
  }, [activeTab, currentPage, searchTerm]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Carica inviti e domande del giocatore
      const [invitationsRes, applicationsRes] = await Promise.all([
        allianceService.getPlayerInvitations(),
        allianceService.getPlayerApplications()
      ]);
      
      setInvitations(invitationsRes.data || []);
      setApplications(applicationsRes.data || []);
      
      // TODO: Verificare se il giocatore è già in un'alleanza
      // setPlayerAlliance(playerAllianceData);
    } catch (error) {
      setError('Errore nel caricamento dati iniziali');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadAlliances = async () => {
    setLoading(true);
    try {
      const response = await allianceService.getAlliances(currentPage, 10, searchTerm);
      setAlliances(response.data || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      setError('Errore nel caricamento alleanze');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlliance = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await allianceService.createAlliance(createForm);
      setPlayerAlliance(response.data);
      setShowCreateForm(false);
      setCreateForm({
        name: '',
        tag: '',
        description: '',
        is_open: true,
        max_members: 50,
        required_level: 1
      });
      setActiveTab('my-alliance');
    } catch (error) {
      setError('Errore nella creazione alleanza');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToAlliance = async (allianceId) => {
    try {
      await allianceService.applyToAlliance(allianceId, 'Richiesta di adesione');
      loadInitialData(); // Ricarica per aggiornare le domande
      alert('Domanda inviata con successo!');
    } catch (error) {
      setError('Errore nell\'invio della domanda');
      console.error(error);
    }
  };

  const handleRespondToInvitation = async (invitationId, response) => {
    try {
      await allianceService.respondToInvitation(invitationId, response);
      loadInitialData(); // Ricarica per aggiornare gli inviti
      if (response === 'accept') {
        setActiveTab('my-alliance');
      }
    } catch (error) {
      setError('Errore nella risposta all\'invito');
      console.error(error);
    }
  };

  const renderBrowseTab = () => (
    <div className="alliance-browse">
      <div className="browse-header">
        <div className="search-section">
          <input
            type="text"
            placeholder="Cerca alleanze..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        {!playerAlliance && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary"
          >
            Crea Alleanza
          </button>
        )}
      </div>

      {showCreateForm && (
        <div className="create-form-overlay">
          <div className="create-form">
            <h3>Crea Nuova Alleanza</h3>
            <form onSubmit={handleCreateAlliance}>
              <div className="form-group">
                <label>Nome Alleanza:</label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                  required
                  maxLength="50"
                />
              </div>
              <div className="form-group">
                <label>Tag (3-5 caratteri):</label>
                <input
                  type="text"
                  value={createForm.tag}
                  onChange={(e) => setCreateForm({...createForm, tag: e.target.value.toUpperCase()})}
                  required
                  minLength="3"
                  maxLength="5"
                />
              </div>
              <div className="form-group">
                <label>Descrizione:</label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                  maxLength="500"
                />
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={createForm.is_open}
                    onChange={(e) => setCreateForm({...createForm, is_open: e.target.checked})}
                  />
                  Alleanza aperta (accetta automaticamente le domande)
                </label>
              </div>
              <div className="form-group">
                <label>Massimo membri:</label>
                <input
                  type="number"
                  value={createForm.max_members}
                  onChange={(e) => setCreateForm({...createForm, max_members: parseInt(e.target.value)})}
                  min="10"
                  max="100"
                />
              </div>
              <div className="form-group">
                <label>Livello richiesto:</label>
                <input
                  type="number"
                  value={createForm.required_level}
                  onChange={(e) => setCreateForm({...createForm, required_level: parseInt(e.target.value)})}
                  min="1"
                  max="100"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creazione...' : 'Crea Alleanza'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn btn-secondary"
                >
                  Annulla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="alliances-grid">
        {alliances.map(alliance => (
          <div key={alliance.id} className="alliance-card">
            <div className="alliance-header">
              <h3>[{alliance.tag}] {alliance.name}</h3>
              <span className={`status ${alliance.is_open ? 'open' : 'closed'}`}>
                {alliance.is_open ? 'Aperta' : 'Chiusa'}
              </span>
            </div>
            <div className="alliance-info">
              <p className="description">{alliance.description}</p>
              <div className="stats">
                <span>Membri: {alliance.total_members}/{alliance.max_members}</span>
                <span>Punti: {alliance.total_points?.toLocaleString() || 0}</span>
                <span>Livello richiesto: {alliance.required_level}</span>
              </div>
            </div>
            <div className="alliance-actions">
              {!playerAlliance && (
                <button
                  onClick={() => handleApplyToAlliance(alliance.id)}
                  className="btn btn-primary"
                  disabled={alliance.total_members >= alliance.max_members}
                >
                  {alliance.is_open ? 'Unisciti' : 'Fai Domanda'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            Precedente
          </button>
          <span>Pagina {currentPage} di {totalPages}</span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn btn-secondary"
          >
            Successiva
          </button>
        </div>
      )}
    </div>
  );

  const renderInvitationsTab = () => (
    <div className="invitations-section">
      <h3>Inviti Ricevuti</h3>
      {invitations.length === 0 ? (
        <p>Nessun invito ricevuto.</p>
      ) : (
        <div className="invitations-list">
          {invitations.map(invitation => (
            <div key={invitation.id} className="invitation-card">
              <div className="invitation-info">
                <h4>[{invitation.alliance.tag}] {invitation.alliance.name}</h4>
                <p>{invitation.message}</p>
                <small>Ricevuto il {new Date(invitation.created_at).toLocaleDateString()}</small>
              </div>
              <div className="invitation-actions">
                <button
                  onClick={() => handleRespondToInvitation(invitation.id, 'accept')}
                  className="btn btn-success"
                >
                  Accetta
                </button>
                <button
                  onClick={() => handleRespondToInvitation(invitation.id, 'decline')}
                  className="btn btn-danger"
                >
                  Rifiuta
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderApplicationsTab = () => (
    <div className="applications-section">
      <h3>Le Mie Domande</h3>
      {applications.length === 0 ? (
        <p>Nessuna domanda inviata.</p>
      ) : (
        <div className="applications-list">
          {applications.map(application => (
            <div key={application.id} className="application-card">
              <div className="application-info">
                <h4>[{application.alliance.tag}] {application.alliance.name}</h4>
                <p>{application.message}</p>
                <div className="application-status">
                  <span className={`status ${application.status}`}>
                    {application.status === 'pending' ? 'In Attesa' :
                     application.status === 'accepted' ? 'Accettata' : 'Rifiutata'}
                  </span>
                  <small>Inviata il {new Date(application.created_at).toLocaleDateString()}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderMyAllianceTab = () => (
    <div className="my-alliance-section">
      {playerAlliance ? (
        <div className="alliance-management">
          <h3>[{playerAlliance.tag}] {playerAlliance.name}</h3>
          {/* TODO: Implementare gestione alleanza */}
          <p>Gestione alleanza in sviluppo...</p>
        </div>
      ) : (
        <div className="no-alliance">
          <h3>Non sei membro di alcuna alleanza</h3>
          <p>Unisciti a un'alleanza esistente o creane una nuova per iniziare a collaborare con altri giocatori!</p>
          <button
            onClick={() => setActiveTab('browse')}
            className="btn btn-primary"
          >
            Cerca Alleanze
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="alliance-manager">
      <div className="alliance-header">
        <h2>Gestione Alleanze</h2>
        <div className="alliance-tabs">
          <button
            className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => setActiveTab('browse')}
          >
            Sfoglia Alleanze
          </button>
          <button
            className={`tab ${activeTab === 'invitations' ? 'active' : ''}`}
            onClick={() => setActiveTab('invitations')}
          >
            Inviti ({invitations.length})
          </button>
          <button
            className={`tab ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => setActiveTab('applications')}
          >
            Le Mie Domande ({applications.length})
          </button>
          <button
            className={`tab ${activeTab === 'my-alliance' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-alliance')}
          >
            La Mia Alleanza
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      {loading && <div className="loading">Caricamento...</div>}

      <div className="alliance-content">
        {activeTab === 'browse' && renderBrowseTab()}
        {activeTab === 'invitations' && renderInvitationsTab()}
        {activeTab === 'applications' && renderApplicationsTab()}
        {activeTab === 'my-alliance' && renderMyAllianceTab()}
      </div>
    </div>
  );
};

export default AllianceManager;