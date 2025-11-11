-- =============================================================================
-- MIGRAZIONE: SISTEMA TERRITORI FANTASY
-- =============================================================================
-- Questa migrazione crea il sistema di territori fantasy
-- sostituendo il precedente sistema galattico

USE waynar;

-- La tabella races esiste già, aggiungiamo solo le colonne mancanti se necessario
ALTER TABLE races 
ADD COLUMN IF NOT EXISTS racial_bonus_type ENUM('military', 'economic', 'magical', 'diplomatic') DEFAULT 'military',
ADD COLUMN IF NOT EXISTS bonus_value DECIMAL(3,2) DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS starting_units JSON;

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

-- Razze principali
INSERT INTO races (id, name, description, racial_bonus_type, bonus_value, starting_units) VALUES 
(1, 'Umani', 'Razza versatile con bonus economici', 'economic', 1.2, '{"warriors": 10, "archers": 5}'),
(2, 'Elfi', 'Maestri della magia e degli archi', 'magical', 1.3, '{"archers": 15, "mages": 3}'),
(3, 'Nani', 'Esperti minatori e fabbri', 'economic', 1.5, '{"warriors": 12, "miners": 8}'),
(4, 'Orchi', 'Feroci guerrieri con bonus militari', 'military', 1.4, '{"warriors": 20, "raiders": 5}')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Regioni principali
INSERT INTO regions (id, name, description, biome_type, climate, max_territories) VALUES 
(1, 'Terre Centrali', 'Le fertili terre centrali dove iniziano i nuovi giocatori', 'plains', 'temperate', 50),
(2, 'Foreste del Nord', 'Vaste foreste ricche di legname e creature magiche', 'forest', 'cold', 40),
(3, 'Montagne Orientali', 'Catene montuose ricche di metalli preziosi', 'mountain', 'cold', 30),
(4, 'Deserti del Sud', 'Terre aride con cristalli rari', 'desert', 'hot', 35)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Territori iniziali nelle Terre Centrali (griglia 10x5)
INSERT INTO territories (region_id, name, position_x, position_y, territory_type, metal_abundance, crystal_abundance, deuterium_abundance) VALUES
-- Prima riga
(1, 'Piana Verde', 1, 1, 'plains', 1.0, 0.8, 1.2),
(1, 'Colle Dorato', 2, 1, 'hills', 1.3, 0.9, 0.8),
(1, 'Bosco Piccolo', 3, 1, 'forest', 0.8, 1.1, 1.0),
(1, 'Fiume Azzurro', 4, 1, 'river', 0.9, 1.0, 1.5),
(1, 'Piana Est', 5, 1, 'plains', 1.1, 0.9, 1.0),
(1, 'Colle Roccioso', 6, 1, 'hills', 1.4, 0.8, 0.7),
(1, 'Bosco Fitto', 7, 1, 'forest', 0.7, 1.2, 1.1),
(1, 'Lago Sereno', 8, 1, 'lake', 0.8, 0.9, 1.8),
(1, 'Piana Ovest', 9, 1, 'plains', 1.0, 1.0, 1.0),
(1, 'Rovine Antiche', 10, 1, 'ruins', 1.5, 1.5, 0.5),
-- Seconda riga
(1, 'Valle Verde', 1, 2, 'plains', 1.1, 0.9, 1.1),
(1, 'Monte Basso', 2, 2, 'mountain', 1.6, 0.7, 0.6),
(1, 'Radura', 3, 2, 'forest', 0.9, 1.0, 1.2),
(1, 'Guado', 4, 2, 'river', 0.8, 1.1, 1.6),
(1, 'Campo Fertile', 5, 2, 'plains', 1.2, 0.8, 1.3),
(1, 'Altura', 6, 2, 'hills', 1.3, 0.9, 0.8),
(1, 'Bosco Denso', 7, 2, 'forest', 0.6, 1.3, 1.0),
(1, 'Stagno', 8, 2, 'lake', 0.9, 0.8, 1.7),
(1, 'Prateria', 9, 2, 'plains', 1.0, 1.1, 0.9),
(1, 'Tempio Rovinato', 10, 2, 'ruins', 1.4, 1.6, 0.4),
-- Terza riga
(1, 'Piana Centrale', 1, 3, 'plains', 1.0, 1.0, 1.0),
(1, 'Collina Ventosa', 2, 3, 'hills', 1.2, 1.0, 0.9),
(1, 'Bosco Misto', 3, 3, 'forest', 0.8, 1.1, 1.1),
(1, 'Torrente', 4, 3, 'river', 0.9, 1.0, 1.4),
(1, 'Terra Ricca', 5, 3, 'plains', 1.3, 0.7, 1.2),
(1, 'Poggio', 6, 3, 'hills', 1.1, 1.1, 0.9),
(1, 'Foresta Antica', 7, 3, 'forest', 0.7, 1.4, 0.9),
(1, 'Laghetto', 8, 3, 'lake', 0.8, 0.9, 1.6),
(1, 'Campo Aperto', 9, 3, 'plains', 1.1, 0.9, 1.0),
(1, 'Fortezza Abbandonata', 10, 3, 'ruins', 1.3, 1.4, 0.6),
-- Quarta riga
(1, 'Valle Profonda', 1, 4, 'plains', 0.9, 1.1, 1.2),
(1, 'Picco Minore', 2, 4, 'mountain', 1.5, 0.8, 0.7),
(1, 'Sottobosco', 3, 4, 'forest', 0.8, 1.0, 1.3),
(1, 'Cascata', 4, 4, 'river', 0.7, 1.2, 1.7),
(1, 'Pianura Sud', 5, 4, 'plains', 1.0, 1.0, 1.1),
(1, 'Colle Isolato', 6, 4, 'hills', 1.4, 0.8, 0.8),
(1, 'Bosco Scuro', 7, 4, 'forest', 0.6, 1.2, 1.2),
(1, 'Palude', 8, 4, 'lake', 0.7, 0.8, 1.9),
(1, 'Steppa', 9, 4, 'plains', 1.2, 0.8, 0.9),
(1, 'Torre Diroccata', 10, 4, 'ruins', 1.6, 1.3, 0.5),
-- Quinta riga
(1, 'Confine Sud', 1, 5, 'plains', 1.1, 0.9, 1.0),
(1, 'Rupe', 2, 5, 'mountain', 1.7, 0.6, 0.8),
(1, 'Margine Bosco', 3, 5, 'forest', 0.9, 1.0, 1.1),
(1, 'Sorgente', 4, 5, 'river', 0.8, 1.1, 1.5),
(1, 'Ultimo Campo', 5, 5, 'plains', 1.0, 1.1, 1.0),
(1, 'Altura Finale', 6, 5, 'hills', 1.2, 1.0, 0.9),
(1, 'Bosco Limite', 7, 5, 'forest', 0.8, 1.1, 1.0),
(1, 'Pozza', 8, 5, 'lake', 0.9, 0.8, 1.4),
(1, 'Piana Finale', 9, 5, 'plains', 1.0, 1.0, 1.0),
(1, 'Cittadella Perduta', 10, 5, 'ruins', 1.8, 1.7, 0.3)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Connessioni base tra territori adiacenti (solo alcuni esempi)
INSERT INTO territory_connections (territory_from_id, territory_to_id, connection_type, travel_time) VALUES
-- Connessioni orizzontali prima riga
(1, 2, 'road', 45),
(2, 3, 'road', 50),
(3, 4, 'road', 40),
(4, 5, 'bridge', 35),
-- Connessioni verticali prima colonna
(1, 11, 'road', 60),
(11, 21, 'road', 55),
(21, 31, 'road', 50),
(31, 41, 'road', 65)
ON DUPLICATE KEY UPDATE travel_time = VALUES(travel_time);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_territories_region ON territories(region_id);
CREATE INDEX IF NOT EXISTS idx_territories_player_controlled ON territories(controlling_player_id, is_neutral);
CREATE INDEX IF NOT EXISTS idx_settlements_player_type ON settlements(player_id, settlement_type);
CREATE INDEX IF NOT EXISTS idx_expeditions_status ON expeditions(status, arrival_time);
CREATE INDEX IF NOT EXISTS idx_races_bonus ON races(racial_bonus_type);