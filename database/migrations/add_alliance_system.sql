-- Migration per aggiungere il sistema alleanze e gilde
-- Eseguire questo script per aggiungere le funzionalità di alleanze

START TRANSACTION;

-- Tabella Alleanze
CREATE TABLE IF NOT EXISTS alliances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    tag VARCHAR(10) NOT NULL UNIQUE,
    description TEXT,
    leader_id INT NOT NULL,
    
    -- Impostazioni alleanza
    is_open BOOLEAN DEFAULT FALSE, -- Se aperta a tutti o solo su invito
    max_members INT DEFAULT 50,
    required_level INT DEFAULT 1,
    
    -- Statistiche
    total_members INT DEFAULT 1,
    total_points INT DEFAULT 0,
    total_military_points INT DEFAULT 0,
    
    -- Diplomazia
    diplomacy_status ENUM('neutral', 'friendly', 'hostile') DEFAULT 'neutral',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (leader_id) REFERENCES players(id) ON DELETE CASCADE,
    INDEX idx_alliance_leader (leader_id),
    INDEX idx_alliance_points (total_points DESC),
    INDEX idx_alliance_military (total_military_points DESC)
);

-- Tabella Membri Alleanza
CREATE TABLE IF NOT EXISTS alliance_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_id INT NOT NULL,
    player_id INT NOT NULL,
    
    -- Ruolo nell'alleanza
    role ENUM('leader', 'officer', 'member', 'recruit') DEFAULT 'member',
    
    -- Permessi
    can_invite BOOLEAN DEFAULT FALSE,
    can_kick BOOLEAN DEFAULT FALSE,
    can_manage_diplomacy BOOLEAN DEFAULT FALSE,
    can_access_treasury BOOLEAN DEFAULT FALSE,
    
    -- Statistiche contribuzione
    contribution_points INT DEFAULT 0,
    military_contribution INT DEFAULT 0,
    
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_player_alliance (player_id),
    INDEX idx_alliance_members (alliance_id),
    INDEX idx_member_role (alliance_id, role),
    INDEX idx_member_contribution (alliance_id, contribution_points DESC)
);

-- Tabella Inviti Alleanza
CREATE TABLE IF NOT EXISTS alliance_invitations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_id INT NOT NULL,
    player_id INT NOT NULL,
    invited_by INT NOT NULL,
    
    message TEXT,
    status ENUM('pending', 'accepted', 'declined', 'expired') DEFAULT 'pending',
    
    expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL 7 DAY),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP NULL,
    
    FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    FOREIGN KEY (invited_by) REFERENCES players(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_pending_invitation (alliance_id, player_id, status),
    INDEX idx_player_invitations (player_id, status),
    INDEX idx_alliance_invitations (alliance_id, status)
);

-- Tabella Richieste di Adesione
CREATE TABLE IF NOT EXISTS alliance_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_id INT NOT NULL,
    player_id INT NOT NULL,
    
    message TEXT,
    status ENUM('pending', 'accepted', 'declined') DEFAULT 'pending',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    reviewed_by INT NULL,
    
    FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES players(id) ON DELETE SET NULL,
    
    UNIQUE KEY unique_pending_application (alliance_id, player_id, status),
    INDEX idx_player_applications (player_id, status),
    INDEX idx_alliance_applications (alliance_id, status)
);

-- Tabella Relazioni Diplomatiche
CREATE TABLE IF NOT EXISTS alliance_diplomacy (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_from_id INT NOT NULL,
    alliance_to_id INT NOT NULL,
    
    relation_type ENUM('war', 'peace', 'alliance', 'non_aggression') DEFAULT 'peace',
    
    -- Dettagli relazione
    proposed_by INT NOT NULL, -- Giocatore che ha proposto
    status ENUM('proposed', 'accepted', 'declined', 'active', 'expired') DEFAULT 'proposed',
    
    -- Durata
    duration_days INT DEFAULT 30,
    expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL 30 DAY),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (alliance_from_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (alliance_to_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (proposed_by) REFERENCES players(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_alliance_relation (alliance_from_id, alliance_to_id, relation_type),
    INDEX idx_alliance_diplomacy_from (alliance_from_id),
    INDEX idx_alliance_diplomacy_to (alliance_to_id),
    INDEX idx_diplomacy_status (status, expires_at)
);

-- Tabella Tesoro Alleanza
CREATE TABLE IF NOT EXISTS alliance_treasury (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_id INT NOT NULL,
    resource_type ENUM('metal', 'crystal', 'deuterium', 'energy') NOT NULL,
    quantity BIGINT DEFAULT 0,
    
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_alliance_resource (alliance_id, resource_type),
    INDEX idx_alliance_treasury (alliance_id)
);

-- Tabella Log Attività Alleanza
CREATE TABLE IF NOT EXISTS alliance_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_id INT NOT NULL,
    player_id INT NULL,
    
    action_type ENUM(
        'member_joined', 'member_left', 'member_kicked', 'member_promoted', 'member_demoted',
        'alliance_created', 'alliance_disbanded', 'diplomacy_proposed', 'diplomacy_accepted',
        'treasury_deposit', 'treasury_withdrawal', 'settings_changed'
    ) NOT NULL,
    
    description TEXT NOT NULL,
    metadata JSON NULL, -- Dati aggiuntivi specifici per l'azione
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE SET NULL,
    
    INDEX idx_alliance_logs (alliance_id, created_at DESC),
    INDEX idx_alliance_logs_type (alliance_id, action_type, created_at DESC)
);

-- Aggiungere colonna alliance_id alla tabella players
ALTER TABLE players 
ADD COLUMN alliance_id INT NULL,
ADD FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE SET NULL,
ADD INDEX idx_player_alliance (alliance_id);

-- Trigger per aggiornare automaticamente le statistiche dell'alleanza
DELIMITER //

CREATE TRIGGER update_alliance_stats_on_join
AFTER INSERT ON alliance_members
FOR EACH ROW
BEGIN
    UPDATE alliances 
    SET total_members = (
        SELECT COUNT(*) 
        FROM alliance_members 
        WHERE alliance_id = NEW.alliance_id
    )
    WHERE id = NEW.alliance_id;
END//

CREATE TRIGGER update_alliance_stats_on_leave
AFTER DELETE ON alliance_members
FOR EACH ROW
BEGIN
    UPDATE alliances 
    SET total_members = (
        SELECT COUNT(*) 
        FROM alliance_members 
        WHERE alliance_id = OLD.alliance_id
    )
    WHERE id = OLD.alliance_id;
END//

DELIMITER ;

COMMIT;

-- Inserimento dati di esempio per test
INSERT INTO alliances (name, tag, description, leader_id) VALUES
('Guardiani del Regno', 'GDR', 'Un\'alleanza dedicata alla protezione dei territori del regno', 1),
('Mercanti Uniti', 'MU', 'Alleanza focalizzata sul commercio e lo sviluppo economico', 2),
('Guerrieri delle Ombre', 'GDS', 'Alleanza militare specializzata in tattiche stealth', 3)
ON DUPLICATE KEY UPDATE name = VALUES(name);