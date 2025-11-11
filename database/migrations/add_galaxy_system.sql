-- =============================================================================
-- MIGRAZIONE: SISTEMA MAPPA GALATTICA
-- =============================================================================
-- Questa migrazione aggiunge il sistema completo di mappa galattica
-- con galassie, sistemi solari e pianeti

USE waynar;

-- Tabella Galassie
CREATE TABLE IF NOT EXISTS galaxies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    max_systems INT DEFAULT 499,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella Sistemi Solari
CREATE TABLE IF NOT EXISTS solar_systems (
    id INT PRIMARY KEY AUTO_INCREMENT,
    galaxy_id INT NOT NULL,
    position INT NOT NULL, -- Posizione nel sistema (1-499)
    name VARCHAR(100),
    star_type ENUM('yellow', 'red', 'blue', 'white', 'orange') DEFAULT 'yellow',
    max_planets INT DEFAULT 15,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (galaxy_id) REFERENCES galaxies(id) ON DELETE CASCADE,
    UNIQUE KEY unique_galaxy_position (galaxy_id, position),
    INDEX idx_galaxy_position (galaxy_id, position)
);

-- Tabella Pianeti
CREATE TABLE IF NOT EXISTS planets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    solar_system_id INT NOT NULL,
    position INT NOT NULL, -- Posizione nel sistema solare (1-15)
    name VARCHAR(100),
    player_id INT NULL, -- NULL se non colonizzato
    planet_type ENUM('rocky', 'desert', 'jungle', 'ice', 'gas_giant') DEFAULT 'rocky',
    size INT DEFAULT 163, -- Dimensione del pianeta (campi disponibili)
    temperature INT DEFAULT 20, -- Temperatura media
    
    -- Coordinate galattiche
    galaxy INT NOT NULL,
    system INT NOT NULL,
    planet INT NOT NULL,
    
    -- Risorse base del pianeta
    metal_mine_base_production DECIMAL(10,2) DEFAULT 30.0,
    crystal_mine_base_production DECIMAL(10,2) DEFAULT 20.0,
    deuterium_synthesizer_base_production DECIMAL(10,2) DEFAULT 10.0,
    
    -- Stato del pianeta
    is_colonized BOOLEAN DEFAULT FALSE,
    is_capital BOOLEAN DEFAULT FALSE,
    is_moon BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (solar_system_id) REFERENCES solar_systems(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE SET NULL,
    
    UNIQUE KEY unique_system_position (solar_system_id, position),
    UNIQUE KEY unique_coordinates (galaxy, system, planet),
    INDEX idx_player_planets (player_id),
    INDEX idx_coordinates (galaxy, system, planet),
    INDEX idx_colonized (is_colonized)
);

-- Tabella Lune (opzionale per future espansioni)
CREATE TABLE IF NOT EXISTS moons (
    id INT PRIMARY KEY AUTO_INCREMENT,
    planet_id INT NOT NULL,
    name VARCHAR(100),
    size INT DEFAULT 8944, -- Dimensione della luna
    temperature INT DEFAULT -50,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (planet_id) REFERENCES planets(id) ON DELETE CASCADE,
    INDEX idx_planet_moon (planet_id)
);

-- Tabella per tracking delle esplorazioni
CREATE TABLE IF NOT EXISTS explorations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    player_id INT NOT NULL,
    target_galaxy INT NOT NULL,
    target_system INT NOT NULL,
    target_planet INT NOT NULL,
    exploration_type ENUM('spy', 'attack', 'transport', 'colonize') NOT NULL,
    fleet_composition JSON, -- Composizione della flotta
    departure_time TIMESTAMP NULL,
    arrival_time TIMESTAMP NULL,
    return_time TIMESTAMP NULL,
    status ENUM('traveling', 'arrived', 'returning', 'completed', 'cancelled') DEFAULT 'traveling',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    INDEX idx_player_explorations (player_id),
    INDEX idx_target_coordinates (target_galaxy, target_system, target_planet),
    INDEX idx_status_times (status, arrival_time, return_time)
);

-- Inserimento dati iniziali

-- Galassia principale
INSERT INTO galaxies (id, name, description, max_systems) VALUES 
(1, 'Galassia Principale', 'La galassia principale dove iniziano tutti i giocatori', 499)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Generazione di alcuni sistemi solari iniziali (primi 50 sistemi)
INSERT INTO solar_systems (galaxy_id, position, name, star_type) VALUES
(1, 1, 'Sistema Alpha', 'yellow'),
(1, 2, 'Sistema Beta', 'red'),
(1, 3, 'Sistema Gamma', 'blue'),
(1, 4, 'Sistema Delta', 'white'),
(1, 5, 'Sistema Epsilon', 'orange')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Generazione pianeti per i primi sistemi
-- Sistema 1 (Alpha)
INSERT INTO planets (solar_system_id, position, name, planet_type, size, temperature, galaxy, system, planet) VALUES
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 1), 1, 'Alpha I', 'rocky', 163, 45, 1, 1, 1),
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 1), 2, 'Alpha II', 'desert', 180, 65, 1, 1, 2),
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 1), 3, 'Alpha III', 'jungle', 200, 25, 1, 1, 3),
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 1), 4, 'Alpha IV', 'ice', 120, -20, 1, 1, 4),
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 1), 5, 'Alpha V', 'gas_giant', 300, -100, 1, 1, 5)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Sistema 2 (Beta)
INSERT INTO planets (solar_system_id, position, name, planet_type, size, temperature, galaxy, system, planet) VALUES
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 2), 1, 'Beta I', 'desert', 150, 80, 1, 2, 1),
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 2), 2, 'Beta II', 'rocky', 170, 55, 1, 2, 2),
((SELECT id FROM solar_systems WHERE galaxy_id = 1 AND position = 2), 3, 'Beta III', 'ice', 140, -10, 1, 2, 3)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Trigger per aggiornare le coordinate quando viene inserito un pianeta
DROP TRIGGER IF EXISTS update_planet_coordinates;
DELIMITER //
CREATE TRIGGER update_planet_coordinates 
BEFORE INSERT ON planets
FOR EACH ROW
BEGIN
    DECLARE sys_galaxy INT;
    DECLARE sys_position INT;
    
    -- Ottieni galaxy e position dal sistema solare
    SELECT s.galaxy_id, s.position INTO sys_galaxy, sys_position
    FROM solar_systems s 
    WHERE s.id = NEW.solar_system_id;
    
    -- Imposta le coordinate solo se non sono già state impostate
    IF NEW.galaxy IS NULL OR NEW.galaxy = 0 THEN
        SET NEW.galaxy = sys_galaxy;
    END IF;
    
    IF NEW.system IS NULL OR NEW.system = 0 THEN
        SET NEW.system = sys_position;
    END IF;
    
    IF NEW.planet IS NULL OR NEW.planet = 0 THEN
        SET NEW.planet = NEW.position;
    END IF;
END//
DELIMITER ;

-- Indici aggiuntivi per performance
CREATE INDEX IF NOT EXISTS idx_planets_galaxy_system ON planets(galaxy, system);
CREATE INDEX IF NOT EXISTS idx_planets_player_colonized ON planets(player_id, is_colonized);
CREATE INDEX IF NOT EXISTS idx_solar_systems_galaxy ON solar_systems(galaxy_id);

SELECT 'Sistema mappa galattica creato con successo!' as message;