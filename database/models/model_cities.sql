-- Tabella per gestire le città dei giocatori
CREATE TABLE IF NOT EXISTS player_cities (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type ENUM('città', 'colonia', 'raccolta_risorse') DEFAULT 'città',
    coord_x INTEGER NOT NULL,
    coord_y INTEGER NOT NULL,
    is_capital BOOLEAN DEFAULT FALSE,
    population INTEGER DEFAULT 1000,
    max_population INTEGER DEFAULT 5000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE(coord_x, coord_y),
    INDEX idx_player_cities_player (player_id),
    INDEX idx_player_cities_coords (coord_x, coord_y)
);

-- Modifica tabella player_buildings per includere city_id
ALTER TABLE player_buildings 
ADD COLUMN city_id INTEGER REFERENCES player_cities(id) ON DELETE CASCADE,
ADD INDEX idx_player_buildings_city (city_id);

-- Modifica tabella player_troops per includere city_id
ALTER TABLE player_troops 
ADD COLUMN city_id INTEGER REFERENCES player_cities(id) ON DELETE CASCADE,
ADD INDEX idx_player_troops_city (city_id);

-- Modifica tabella player_magical_beasts per includere city_id
ALTER TABLE player_magical_beasts 
ADD COLUMN city_id INTEGER REFERENCES player_cities(id) ON DELETE CASCADE,
ADD INDEX idx_player_beasts_city (city_id);

-- Rimuovi i vincoli UNIQUE esistenti che non includono city_id
ALTER TABLE player_buildings DROP INDEX player_id;
ALTER TABLE player_troops DROP INDEX player_id;
ALTER TABLE player_magical_beasts DROP INDEX player_id;

-- Aggiungi nuovi vincoli UNIQUE che includono city_id
ALTER TABLE player_buildings ADD UNIQUE KEY unique_player_building_city (player_id, building_id, city_id);
ALTER TABLE player_troops ADD UNIQUE KEY unique_player_troop_city (player_id, troop_id, city_id);
ALTER TABLE player_magical_beasts ADD UNIQUE KEY unique_player_beast_city (player_id, beast_id, city_id);