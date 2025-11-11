-- Migration per aggiungere il sistema delle città
-- Eseguire questo script per aggiornare il database esistente

-- 1. Creare la tabella player_cities
CREATE TABLE IF NOT EXISTS player_cities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('città', 'colonia', 'raccolta_risorse') DEFAULT 'città',
    coord_x INT NOT NULL,
    coord_y INT NOT NULL,
    is_capital BOOLEAN DEFAULT FALSE,
    population INT DEFAULT 1000,
    max_population INT DEFAULT 5000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    UNIQUE KEY unique_coords (coord_x, coord_y),
    INDEX idx_player_cities_player (player_id),
    INDEX idx_player_cities_coords (coord_x, coord_y)
);

-- 2. Aggiungere city_id alle tabelle esistenti
-- Aggiungi colonna city_id a player_buildings
ALTER TABLE player_buildings 
ADD COLUMN city_id INT DEFAULT NULL,
ADD INDEX idx_player_buildings_city (city_id);

-- Aggiungi colonna city_id a player_troops
ALTER TABLE player_troops 
ADD COLUMN city_id INT DEFAULT NULL,
ADD INDEX idx_player_troops_city (city_id);

-- Aggiungi colonna city_id a player_magical_beasts
ALTER TABLE player_magical_beasts 
ADD COLUMN city_id INT DEFAULT NULL,
ADD INDEX idx_player_beasts_city (city_id);

-- 3. Creare città capitale per tutti i giocatori esistenti
INSERT INTO player_cities (player_id, name, type, coord_x, coord_y, is_capital)
SELECT 
    id as player_id,
    CONCAT(username, ' - Capitale') as name,
    'città' as type,
    (id * 10) as coord_x,  -- Coordinate temporanee basate sull'ID
    (id * 10) as coord_y,
    TRUE as is_capital
FROM players
WHERE id NOT IN (SELECT DISTINCT player_id FROM player_cities WHERE is_capital = TRUE);

-- 4. Aggiornare le tabelle esistenti per collegare tutto alla città capitale
UPDATE player_buildings pb
JOIN player_cities pc ON pb.player_id = pc.player_id AND pc.is_capital = TRUE
SET pb.city_id = pc.id
WHERE pb.city_id IS NULL;

UPDATE player_troops pt
JOIN player_cities pc ON pt.player_id = pc.player_id AND pc.is_capital = TRUE
SET pt.city_id = pc.id
WHERE pt.city_id IS NULL;

UPDATE player_magical_beasts pmb
JOIN player_cities pc ON pmb.player_id = pc.player_id AND pc.is_capital = TRUE
SET pmb.city_id = pc.id
WHERE pmb.city_id IS NULL;

-- 5. Aggiungere vincoli di foreign key
ALTER TABLE player_buildings 
ADD CONSTRAINT fk_player_buildings_city 
FOREIGN KEY (city_id) REFERENCES player_cities(id) ON DELETE CASCADE;

ALTER TABLE player_troops 
ADD CONSTRAINT fk_player_troops_city 
FOREIGN KEY (city_id) REFERENCES player_cities(id) ON DELETE CASCADE;

ALTER TABLE player_magical_beasts 
ADD CONSTRAINT fk_player_beasts_city 
FOREIGN KEY (city_id) REFERENCES player_cities(id) ON DELETE CASCADE;

-- 6. Rendere city_id NOT NULL dopo aver popolato i dati
ALTER TABLE player_buildings MODIFY city_id INT NOT NULL;
ALTER TABLE player_troops MODIFY city_id INT NOT NULL;
ALTER TABLE player_magical_beasts MODIFY city_id INT NOT NULL;