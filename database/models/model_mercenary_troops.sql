-- Tabella delle truppe mercenarie
CREATE TABLE IF NOT EXISTS mercenary_troops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  mercenary_race VARCHAR(100) NOT NULL,
  tipo ENUM('fanteria', 'arcieri', 'cavalleria', 'assedio', 'volante', 'magico') NOT NULL,
  attack_stat INT NOT NULL,
  defense_stat INT NOT NULL,
  speed_stat INT NOT NULL,
  cargo_stat INT NOT NULL,
  special_abilities JSON,
  training_time INT NOT NULL DEFAULT 60,
  description TEXT,
  availability ENUM('always', 'limited', 'event') DEFAULT 'always',
  max_quantity INT DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella per gestire i costi delle truppe mercenarie
CREATE TABLE IF NOT EXISTS mercenary_troops_resource_cost (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mercenary_troop_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_cost DECIMAL(10,2) NOT NULL,
  UNIQUE(mercenary_troop_id, resource_id),
  FOREIGN KEY (mercenary_troop_id) REFERENCES mercenary_troops(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

-- Tabella per gestire le truppe mercenarie dei giocatori
CREATE TABLE IF NOT EXISTS player_mercenary_troops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  mercenary_troop_id INT NOT NULL,
  quantity INT DEFAULT 0,
  in_training INT DEFAULT 0,
  training_start_time DATETIME,
  training_end_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE(player_id, mercenary_troop_id),
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
  FOREIGN KEY (mercenary_troop_id) REFERENCES mercenary_troops(id) ON DELETE CASCADE
);

-- Indici per ottimizzare le query
CREATE INDEX idx_mercenary_troops_race ON mercenary_troops(mercenary_race);
CREATE INDEX idx_mercenary_costs ON mercenary_troops_resource_cost(mercenary_troop_id);
CREATE INDEX idx_player_mercenary_troops ON player_mercenary_troops(player_id);