-- Schema del database Waynar
USE waynar;

-- Tabella per gestire i livelli degli edifici dei giocatori
CREATE TABLE IF NOT EXISTS player_buildings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  building_id INT NOT NULL,
  level INT DEFAULT 1,
  is_upgrading BOOLEAN DEFAULT FALSE,
  upgrade_start_time DATETIME,
  upgrade_end_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, building_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (building_id) REFERENCES buildings(id)
);

-- Tabella per gestire i livelli delle ricerche dei giocatori
CREATE TABLE IF NOT EXISTS player_researches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  research_id INT NOT NULL,
  level INT DEFAULT 0,
  is_researching BOOLEAN DEFAULT FALSE,
  research_start_time DATETIME,
  research_end_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, research_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (research_id) REFERENCES researches(id)
);

-- Tabella per gestire le truppe dei giocatori
CREATE TABLE IF NOT EXISTS player_troops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  troop_id INT NOT NULL,
  quantity INT DEFAULT 0,
  in_training INT DEFAULT 0,
  training_start_time DATETIME,
  training_end_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, troop_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (troop_id) REFERENCES troops(id)
);

-- Tabella per gestire le bestie magiche dei giocatori
CREATE TABLE IF NOT EXISTS player_magical_beasts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  beast_id INT NOT NULL,
  quantity INT DEFAULT 0,
  in_summoning INT DEFAULT 0,
  summoning_start_time DATETIME,
  summoning_end_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, beast_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (beast_id) REFERENCES magical_beasts(id)
);

-- Tabella per gestire i bonus globali dei giocatori
CREATE TABLE IF NOT EXISTS player_bonuses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  bonus_type VARCHAR(50) NOT NULL,
  bonus_value DECIMAL(5,2) DEFAULT 0,
  source VARCHAR(50),
  expiry_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, bonus_type, source),
  FOREIGN KEY (player_id) REFERENCES players(id)
);

-- Tabella per gestire i bonus di produzione delle risorse
CREATE TABLE IF NOT EXISTS resource_production_bonuses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  resource_id INT NOT NULL,
  bonus_percentage DECIMAL(5,2) DEFAULT 0,
  source VARCHAR(50),
  expiry_time DATETIME,
  UNIQUE(player_id, resource_id, source),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Tabella per gestire le risorse dei giocatori
CREATE TABLE IF NOT EXISTS player_resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  resource_id INT NOT NULL,
  quantita DECIMAL(15,2) DEFAULT 0,
  produzione_oraria DECIMAL(10,2) DEFAULT 0,
  capacita_massima DECIMAL(15,2) DEFAULT 1000,
  bonus_produzione DECIMAL(5,2) DEFAULT 0,
  ultimo_aggiornamento DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, resource_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Indici per ottimizzare le query più comuni
CREATE INDEX IF NOT EXISTS idx_player_buildings_player ON player_buildings(player_id);
CREATE INDEX IF NOT EXISTS idx_player_researches_player ON player_researches(player_id);
CREATE INDEX IF NOT EXISTS idx_player_troops_player ON player_troops(player_id);
CREATE INDEX IF NOT EXISTS idx_player_beasts_player ON player_magical_beasts(player_id);
CREATE INDEX IF NOT EXISTS idx_player_bonuses_player ON player_bonuses(player_id);
CREATE INDEX IF NOT EXISTS idx_player_resources_player ON player_resources(player_id);