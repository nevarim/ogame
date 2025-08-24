-- Tabella per gestire i giocatori
CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    race VARCHAR(50) NOT NULL CHECK (race IN ('umani', 'elfi', 'nani', 'halfling', 'gnomi', 'mezzelfi')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Tabella per gestire i livelli degli edifici dei giocatori
CREATE TABLE IF NOT EXISTS player_buildings (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    building_id INTEGER REFERENCES buildings(id),
    level INTEGER DEFAULT 1,
    is_upgrading BOOLEAN DEFAULT FALSE,
    upgrade_start_time TIMESTAMP,
    upgrade_end_time TIMESTAMP,
    UNIQUE(player_id, building_id)
);

-- Tabella per gestire i livelli delle ricerche dei giocatori
CREATE TABLE IF NOT EXISTS player_researches (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    research_id INTEGER REFERENCES researches(id),
    level INTEGER DEFAULT 0,
    is_researching BOOLEAN DEFAULT FALSE,
    research_start_time TIMESTAMP,
    research_end_time TIMESTAMP,
    UNIQUE(player_id, research_id)
);

-- Tabella per gestire le truppe dei giocatori
CREATE TABLE IF NOT EXISTS player_troops (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    troop_id INTEGER REFERENCES troops(id),
    quantity INTEGER DEFAULT 0,
    in_training INTEGER DEFAULT 0,
    training_start_time TIMESTAMP,
    training_end_time TIMESTAMP,
    UNIQUE(player_id, troop_id)
);

-- Tabella per gestire le bestie magiche dei giocatori
CREATE TABLE IF NOT EXISTS player_magical_beasts (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    beast_id INTEGER REFERENCES magical_beasts(id),
    quantity INTEGER DEFAULT 0,
    in_summoning INTEGER DEFAULT 0,
    summoning_start_time TIMESTAMP,
    summoning_end_time TIMESTAMP,
    UNIQUE(player_id, beast_id)
);

-- Tabella per gestire i bonus globali dei giocatori
CREATE TABLE IF NOT EXISTS player_bonuses (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    bonus_type VARCHAR(50) NOT NULL,
    bonus_value DECIMAL(5,2) DEFAULT 0,
    source VARCHAR(50),
    expiry_time TIMESTAMP,
    UNIQUE(player_id, bonus_type, source)
);

-- Indici per ottimizzare le query più comuni
CREATE INDEX idx_player_buildings_player ON player_buildings(player_id);
CREATE INDEX idx_player_researches_player ON player_researches(player_id);
CREATE INDEX idx_player_troops_player ON player_troops(player_id);
CREATE INDEX idx_player_beasts_player ON player_magical_beasts(player_id);
CREATE INDEX idx_player_bonuses_player ON player_bonuses(player_id);