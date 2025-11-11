-- =============================================================================
-- MODELLO TERRITORI FANTASY
-- =============================================================================
-- Questo file contiene la struttura delle tabelle per il sistema di territori fantasy
-- che include regioni, territori e insediamenti

-- Tabella Regioni (grandi aree geografiche)
CREATE TABLE IF NOT EXISTS regions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    biome_type ENUM('forest', 'mountain', 'desert', 'plains', 'swamp', 'tundra', 'coastal') DEFAULT 'plains',
    climate ENUM('temperate', 'cold', 'hot', 'tropical', 'arctic') DEFAULT 'temperate',
    danger_level INT DEFAULT 1, -- 1-10, influenza la difficoltà
    max_territories INT DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella Territori (aree controllabili)
CREATE TABLE IF NOT EXISTS territories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    region_id INT NOT NULL,
    name VARCHAR(100),
    position_x INT NOT NULL, -- Coordinate X nella regione
    position_y INT NOT NULL, -- Coordinate Y nella regione
    territory_type ENUM('plains', 'hills', 'forest', 'mountain', 'river', 'lake', 'ruins') DEFAULT 'plains',
    size ENUM('small', 'medium', 'large', 'huge') DEFAULT 'medium',
    
    -- Controllo del territorio
    controlling_race_id INT NULL, -- Razza che controlla il territorio
    controlling_player_id INT NULL, -- Giocatore che controlla il territorio
    is_neutral BOOLEAN DEFAULT TRUE,
    
    -- Risorse del territorio
    metal_abundance DECIMAL(3,2) DEFAULT 1.0, -- Moltiplicatore produzione metallo
    crystal_abundance DECIMAL(3,2) DEFAULT 1.0, -- Moltiplicatore produzione cristallo
    deuterium_abundance DECIMAL(3,2) DEFAULT 1.0, -- Moltiplicatore produzione deuterio
    
    -- Caratteristiche speciali
    has_special_resource BOOLEAN DEFAULT FALSE,
    special_resource_type VARCHAR(50) NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE CASCADE,
    FOREIGN KEY (controlling_race_id) REFERENCES races(id) ON DELETE SET NULL,
    FOREIGN KEY (controlling_player_id) REFERENCES players(id) ON DELETE SET NULL,
    
    UNIQUE KEY unique_region_position (region_id, position_x, position_y),
    INDEX idx_region_position (region_id, position_x, position_y),
    INDEX idx_controlling_player (controlling_player_id),
    INDEX idx_controlling_race (controlling_race_id)
);

-- Tabella Insediamenti (città, fortezze, avamposti)
CREATE TABLE IF NOT EXISTS settlements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    territory_id INT NOT NULL,
    player_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    settlement_type ENUM('village', 'town', 'city', 'fortress', 'outpost', 'capital') DEFAULT 'village',
    
    -- Livello e sviluppo
    level INT DEFAULT 1,
    population INT DEFAULT 100,
    max_population INT DEFAULT 1000,
    
    -- Difese
    walls_level INT DEFAULT 0,
    garrison_size INT DEFAULT 0,
    
    -- Stato
    is_capital BOOLEAN DEFAULT FALSE,
    is_under_siege BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (territory_id) REFERENCES territories(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    
    INDEX idx_territory_settlements (territory_id),
    INDEX idx_player_settlements (player_id),
    INDEX idx_settlement_type (settlement_type)
);

-- Tabella Strade e Connessioni
CREATE TABLE IF NOT EXISTS territory_connections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    territory_from_id INT NOT NULL,
    territory_to_id INT NOT NULL,
    connection_type ENUM('road', 'river', 'mountain_pass', 'bridge', 'portal') DEFAULT 'road',
    travel_time INT DEFAULT 60, -- Tempo di viaggio in minuti
    is_blocked BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (territory_from_id) REFERENCES territories(id) ON DELETE CASCADE,
    FOREIGN KEY (territory_to_id) REFERENCES territories(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_connection (territory_from_id, territory_to_id),
    INDEX idx_from_territory (territory_from_id),
    INDEX idx_to_territory (territory_to_id)
);

-- Tabella Spedizioni e Movimenti
CREATE TABLE IF NOT EXISTS expeditions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    player_id INT NOT NULL,
    from_settlement_id INT NOT NULL,
    target_territory_id INT NOT NULL,
    target_settlement_id INT NULL, -- NULL se è esplorazione
    
    expedition_type ENUM('explore', 'trade', 'attack', 'colonize', 'raid') NOT NULL,
    army_composition JSON, -- Composizione dell'esercito
    resources_carried JSON, -- Risorse trasportate
    
    departure_time TIMESTAMP NULL,
    arrival_time TIMESTAMP NULL,
    return_time TIMESTAMP NULL,
    status ENUM('preparing', 'traveling', 'arrived', 'returning', 'completed', 'failed') DEFAULT 'preparing',
    
    -- Risultati
    battle_result JSON NULL, -- Risultato della battaglia se applicabile
    loot_gained JSON NULL, -- Bottino ottenuto
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    FOREIGN KEY (from_settlement_id) REFERENCES settlements(id) ON DELETE CASCADE,
    FOREIGN KEY (target_territory_id) REFERENCES territories(id) ON DELETE CASCADE,
    FOREIGN KEY (target_settlement_id) REFERENCES settlements(id) ON DELETE SET NULL,
    
    INDEX idx_player_expeditions (player_id),
    INDEX idx_status_times (status, arrival_time, return_time),
    INDEX idx_target_territory (target_territory_id)
);

-- Inserimento dati iniziali

-- Regioni principali
INSERT INTO regions (id, name, description, biome_type, climate, max_territories) VALUES 
(1, 'Terre Centrali', 'Le fertili terre centrali dove iniziano i nuovi giocatori', 'plains', 'temperate', 50),
(2, 'Foreste del Nord', 'Vaste foreste ricche di legname e creature magiche', 'forest', 'cold', 40),
(3, 'Montagne Orientali', 'Catene montuose ricche di metalli preziosi', 'mountain', 'cold', 30),
(4, 'Deserti del Sud', 'Terre aride con cristalli rari', 'desert', 'hot', 35)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_territories_region ON territories(region_id);
CREATE INDEX IF NOT EXISTS idx_territories_player_controlled ON territories(controlling_player_id, is_neutral);
CREATE INDEX IF NOT EXISTS idx_settlements_player_type ON settlements(player_id, settlement_type);