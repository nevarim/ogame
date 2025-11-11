import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../common/LoadingSpinner';
import Modal, { ConfirmModal } from '../common/Modal';
import notificationManager from '../../utils/notifications';
import './UserManagement.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(10);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      } else {
        notificationManager.error('Errore nel caricamento degli utenti');
      }
    } catch (error) {
      console.error('Errore nel caricamento utenti:', error);
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (action, userId) => {
    const user = users.find(u => u.id === userId);
    setSelectedUser(user);
    setConfirmAction({ action, userId });
    setShowConfirmModal(true);
  };

  const executeUserAction = async () => {
    if (!confirmAction) return;
    
    const { action, userId } = confirmAction;
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/users/${userId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        notificationManager.success(`Azione ${action} eseguita con successo`);
        await loadUsers();
      } else {
        const errorData = await response.json();
        notificationManager.error(errorData.message || `Errore nell'esecuzione dell'azione ${action}`);
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
      setConfirmAction(null);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_admin: newRole === 'admin' })
      });
      
      if (response.ok) {
        notificationManager.success('Ruolo utente aggiornato');
        await loadUsers();
      } else {
        const errorData = await response.json();
        notificationManager.error(errorData.message || 'Errore nell\'aggiornamento del ruolo');
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId, newStatus) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (response.ok) {
        notificationManager.success('Stato utente aggiornato');
        await loadUsers();
      } else {
        const errorData = await response.json();
        notificationManager.error(errorData.message || 'Errore nell\'aggiornamento dello stato');
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || 
                       (filterRole === 'admin' && user.is_admin) ||
                       (filterRole === 'user' && !user.is_admin);
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  }).sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  // Paginazione
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('it-IT');
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: 'status-active',
      inactive: 'status-inactive',
      banned: 'status-banned'
    };
    const statusLabels = {
      active: 'Attivo',
      inactive: 'Inattivo',
      banned: 'Bannato'
    };
    return (
      <span className={`status-badge ${statusClasses[status] || statusClasses.active}`}>
        {statusLabels[status] || 'Attivo'}
      </span>
    );
  };

  const getActionText = (action) => {
    const actions = {
      ban: 'bannare',
      unban: 'sbannare',
      activate: 'attivare',
      deactivate: 'disattivare',
      delete: 'eliminare'
    };
    return actions[action] || action;
  };

  return (
    <div className="user-management">
      <div className="section-header">
        <h3>Gestione Utenti</h3>
        <button 
          onClick={loadUsers} 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Caricamento...' : 'Aggiorna'}
        </button>
      </div>

      {/* Filtri e controlli */}
      <div className="controls-section">
        <div className="search-controls">
          <input
            type="text"
            placeholder="Cerca per username o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tutti i ruoli</option>
            <option value="admin">Admin</option>
            <option value="user">Utenti</option>
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tutti gli stati</option>
            <option value="active">Attivi</option>
            <option value="inactive">Inattivi</option>
            <option value="banned">Bannati</option>
          </select>
          
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="sort-select"
          >
            <option value="created_at-desc">Data registrazione (recente)</option>
            <option value="created_at-asc">Data registrazione (vecchia)</option>
            <option value="username-asc">Username (A-Z)</option>
            <option value="username-desc">Username (Z-A)</option>
            <option value="level-desc">Livello (alto)</option>
            <option value="level-asc">Livello (basso)</option>
          </select>
        </div>
      </div>

      {/* Statistiche */}
      <div className="stats-summary">
        <div className="stat-item">
          <span className="stat-label">Totale:</span>
          <span className="stat-value">{users.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Filtrati:</span>
          <span className="stat-value">{filteredUsers.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Admin:</span>
          <span className="stat-value">{users.filter(u => u.is_admin).length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Attivi:</span>
          <span className="stat-value">{users.filter(u => u.status === 'active').length}</span>
        </div>
      </div>
      
      {/* Tabella utenti */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Livello</th>
              <th>Esperienza</th>
              <th>Stato</th>
              <th>Ruolo</th>
              <th>Registrato</th>
              <th>Azioni</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.map(user => (
              <tr key={user.id} className="user-row">
                <td>{user.id}</td>
                <td className="username-cell">
                  <div className="user-info">
                    <span className="username">{user.username}</span>
                    {user.is_admin && <span className="admin-badge">ADMIN</span>}
                  </div>
                </td>
                <td className="email-cell">{user.email}</td>
                <td className="level-cell">{user.level || 1}</td>
                <td className="exp-cell">{user.experience_points || 0}</td>
                <td className="status-cell">
                  <select
                    value={user.status || 'active'}
                    onChange={(e) => updateUserStatus(user.id, e.target.value)}
                    className="status-select"
                    disabled={user.is_admin}
                  >
                    <option value="active">Attivo</option>
                    <option value="inactive">Inattivo</option>
                    <option value="banned">Bannato</option>
                  </select>
                </td>
                <td className="role-cell">
                  <select
                    value={user.is_admin ? 'admin' : 'user'}
                    onChange={(e) => updateUserRole(user.id, e.target.value)}
                    className="role-select"
                  >
                    <option value="user">Utente</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="date-cell">{formatDate(user.created_at)}</td>
                <td className="actions-cell">
                  <div className="action-buttons">
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setShowUserModal(true);
                      }}
                      className="btn btn-info btn-sm"
                      title="Visualizza dettagli"
                    >
                      👁️
                    </button>
                    <button
                      onClick={() => handleUserAction('delete', user.id)}
                      className="btn btn-danger btn-sm"
                      disabled={user.is_admin}
                      title="Elimina utente"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginazione */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            Precedente
          </button>
          
          <span className="page-info">
            Pagina {currentPage} di {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="btn btn-secondary"
          >
            Successiva
          </button>
        </div>
      )}

      {/* Modal dettagli utente */}
      <Modal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        title={`Dettagli Utente: ${selectedUser?.username}`}
        size="large"
      >
        {selectedUser && (
          <div className="user-details">
            <div className="details-grid">
              <div className="detail-row">
                <strong>ID:</strong> {selectedUser.id}
              </div>
              <div className="detail-row">
                <strong>Username:</strong> {selectedUser.username}
              </div>
              <div className="detail-row">
                <strong>Email:</strong> {selectedUser.email}
              </div>
              <div className="detail-row">
                <strong>Livello:</strong> {selectedUser.level || 1}
              </div>
              <div className="detail-row">
                <strong>Esperienza:</strong> {selectedUser.experience_points || 0}
              </div>
              <div className="detail-row">
                <strong>Razza:</strong> {selectedUser.race_id || 'Non selezionata'}
              </div>
              <div className="detail-row">
                <strong>Stato:</strong> {getStatusBadge(selectedUser.status || 'active')}
              </div>
              <div className="detail-row">
                <strong>Ruolo:</strong> 
                <span className={selectedUser.is_admin ? 'admin-badge' : 'user-badge'}>
                  {selectedUser.is_admin ? 'Admin' : 'Utente'}
                </span>
              </div>
              <div className="detail-row">
                <strong>Registrato:</strong> {formatDate(selectedUser.created_at)}
              </div>
              <div className="detail-row">
                <strong>Ultimo aggiornamento:</strong> {formatDate(selectedUser.updated_at)}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal conferma azione */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={executeUserAction}
        title="Conferma Azione"
        message={`Sei sicuro di voler ${getActionText(confirmAction?.action)} l'utente ${selectedUser?.username}?`}
        confirmText="Conferma"
        cancelText="Annulla"
        confirmVariant="danger"
      />

      {loading && (
        <LoadingSpinner
          overlay={true}
          text="Elaborazione in corso..."
          type="orbit"
        />
      )}
    </div>
  );
};

export default UserManagement;