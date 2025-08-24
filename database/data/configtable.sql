-- Schema del database Waynar
USE waynar;

-- Tabella delle risorse
CREATE TABLE IF NOT EXISTS resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  type ENUM('primaria', 'secondaria', 'speciale') NOT NULL,
  imageUrl VARCHAR(255),
  baseProduction DECIMAL(10,2) DEFAULT 0,
  productionMultiplier DECIMAL(5,2) DEFAULT 1.0,
  stored DECIMAL(10,2) DEFAULT 0,
  capacity DECIMAL(10,2) DEFAULT 1000,
  storageMultiplier DECIMAL(5,2) DEFAULT 1.0,
  unlockLevel INT DEFAULT 1,
  unlockRequirements JSON,
  metadata JSON,
  lastUpdate DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella degli edifici (senza foreign key a players)
CREATE TABLE IF NOT EXISTS buildings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  race_id INT NOT NULL,
  level INT DEFAULT 0,
  max_level INT DEFAULT 10,
  description TEXT,
  resource_production JSON,
  resource_storage JSON,
  combat_bonus JSON,
  requirements JSON,
  build_time INT NOT NULL,
  status ENUM('inactive', 'building', 'active') DEFAULT 'inactive',
  construction_start_time DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella delle ricerche
-- Tabella delle ricerche
CREATE TABLE IF NOT EXISTS researches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  prerequisites JSON,
  race_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (race_id) REFERENCES races(id)
);

-- Tabella delle truppe
CREATE TABLE IF NOT EXISTS troops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  race_id INT NOT NULL,
  tipo ENUM('fanteria', 'arcieri', 'cavalleria', 'assedio', 'volante', 'magico') NOT NULL,
  costo JSON,
  statistiche JSON,
  abilita_speciali JSON,
  requisiti_ricerca JSON,
  requisiti_edifici JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella delle bestie magiche
CREATE TABLE IF NOT EXISTS magical_beasts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  race_id INT NOT NULL,
  type ENUM('terrestrial', 'flying', 'aquatic', 'ethereal') NOT NULL,
  power_level INT DEFAULT 1,
  combat_stats JSON,
  magical_abilities JSON,
  resource_cost JSON,
  maintenance_cost JSON,
  summon_time INT NOT NULL DEFAULT 60,
  duration INT,
  research_requirements JSON,
  status ENUM('inactive', 'summoning', 'active') DEFAULT 'inactive',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella per gestire la produzione di risorse degli edifici
CREATE TABLE IF NOT EXISTS building_resource_production (
  id INT AUTO_INCREMENT PRIMARY KEY,
  building_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_production DECIMAL(10,2) DEFAULT 0,
  level_multiplier DECIMAL(5,2) DEFAULT 1.1,
  UNIQUE(building_id, resource_id),
  FOREIGN KEY (building_id) REFERENCES buildings(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Tabella per gestire i costi di upgrade degli edifici
CREATE TABLE IF NOT EXISTS building_upgrade_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  building_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_cost DECIMAL(10,2) NOT NULL,
  level_multiplier DECIMAL(5,2) DEFAULT 1.5,
  UNIQUE(building_id, resource_id),
  FOREIGN KEY (building_id) REFERENCES buildings(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Tabella per gestire i costi delle ricerche
CREATE TABLE IF NOT EXISTS research_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  research_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_cost DECIMAL(10,2) NOT NULL,
  level_multiplier DECIMAL(5,2) DEFAULT 2.0,
  UNIQUE(research_id, resource_id),
  FOREIGN KEY (research_id) REFERENCES researches(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Tabella per gestire i costi di addestramento delle truppe
CREATE TABLE IF NOT EXISTS troop_training_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  troop_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_cost DECIMAL(10,2) NOT NULL,
  UNIQUE(troop_id, resource_id),
  FOREIGN KEY (troop_id) REFERENCES troops(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Tabella per gestire i costi di evocazione delle bestie magiche
CREATE TABLE IF NOT EXISTS beast_summoning_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  beast_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_cost DECIMAL(10,2) NOT NULL,
  UNIQUE(beast_id, resource_id),
  FOREIGN KEY (beast_id) REFERENCES magical_beasts(id),
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);




-- Tabella per gestire la produzione di risorse degli edifici
CREATE TABLE IF NOT EXISTS building_resource_production (
    id SERIAL PRIMARY KEY,
    building_id INTEGER REFERENCES buildings(id),
    resource_id INTEGER REFERENCES resources(id),
    base_production DECIMAL(10,2) DEFAULT 0,
    level_multiplier DECIMAL(5,2) DEFAULT 1.1,
    UNIQUE(building_id, resource_id)
);

-- Tabella per gestire i costi di upgrade degli edifici
CREATE TABLE IF NOT EXISTS building_upgrade_costs (
    id SERIAL PRIMARY KEY,
    building_id INTEGER REFERENCES buildings(id),
    resource_id INTEGER REFERENCES resources(id),
    base_cost DECIMAL(10,2) NOT NULL,
    level_multiplier DECIMAL(5,2) DEFAULT 1.5,
    UNIQUE(building_id, resource_id)
);

-- Tabella per gestire i costi delle ricerche
CREATE TABLE IF NOT EXISTS research_costs (
    id SERIAL PRIMARY KEY,
    research_id INTEGER REFERENCES researches(id),
    resource_id INTEGER REFERENCES resources(id),
    base_cost DECIMAL(10,2) NOT NULL,
    level_multiplier DECIMAL(5,2) DEFAULT 2.0,
    UNIQUE(research_id, resource_id)
);

-- Tabella per gestire i costi di addestramento delle truppe
CREATE TABLE IF NOT EXISTS troop_training_costs (
    id SERIAL PRIMARY KEY,
    troop_id INTEGER REFERENCES troops(id),
    resource_id INTEGER REFERENCES resources(id),
    base_cost DECIMAL(10,2) NOT NULL,
    UNIQUE(troop_id, resource_id)
);

-- Tabella per gestire i costi di evocazione delle bestie magiche
CREATE TABLE IF NOT EXISTS beast_summoning_costs (
    id SERIAL PRIMARY KEY,
    beast_id INTEGER REFERENCES magical_beasts(id),
    resource_id INTEGER REFERENCES resources(id),
    base_cost DECIMAL(10,2) NOT NULL,
    UNIQUE(beast_id, resource_id)
);

-- Tabella per gestire i bonus di produzione delle risorse
CREATE TABLE IF NOT EXISTS resource_production_bonuses (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    resource_id INTEGER REFERENCES resources(id),
    bonus_percentage DECIMAL(5,2) DEFAULT 0,
    source VARCHAR(50),
    expiry_time TIMESTAMP,
    UNIQUE(player_id, resource_id, source)
);

-- Indici per ottimizzare le query di produzione e costi
CREATE INDEX idx_building_production ON building_resource_production(building_id);
CREATE INDEX idx_building_costs ON building_upgrade_costs(building_id);
CREATE INDEX idx_research_costs ON research_costs(research_id);
CREATE INDEX idx_troop_costs ON troop_training_costs(troop_id);
CREATE INDEX idx_beast_costs ON beast_summoning_costs(beast_id);
CREATE INDEX idx_resource_bonuses ON resource_production_bonuses(player_id, resource_id);