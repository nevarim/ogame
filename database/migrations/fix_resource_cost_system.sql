-- Migration per correggere il sistema di costi delle risorse
-- Questo script risolve le inconsistenze e standardizza le tabelle di costi

USE waynar;

-- 1. Correggere la tabella troop_training_costs che ha una definizione incompleta
DROP TABLE IF EXISTS troop_training_costs;
CREATE TABLE IF NOT EXISTS troop_training_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  troop_id INT NOT NULL,
  resource_id INT NOT NULL,
  base_cost DECIMAL(10,2) NOT NULL,
  UNIQUE(troop_id, resource_id),
  FOREIGN KEY (troop_id) REFERENCES troops(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

-- 2. Rinominare beast_summoning_costs per consistenza
DROP TABLE IF EXISTS magical_beasts_resource_cost;
RENAME TABLE beast_summoning_costs TO magical_beasts_resource_cost;

-- 3. Aggiungere ON DELETE CASCADE alle tabelle esistenti se non presente
ALTER TABLE building_resource_production 
DROP FOREIGN KEY IF EXISTS building_resource_production_ibfk_1,
DROP FOREIGN KEY IF EXISTS building_resource_production_ibfk_2;

ALTER TABLE building_resource_production 
ADD FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
ADD FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE;

ALTER TABLE building_upgrade_costs 
DROP FOREIGN KEY IF EXISTS building_upgrade_costs_ibfk_1,
DROP FOREIGN KEY IF EXISTS building_upgrade_costs_ibfk_2;

ALTER TABLE building_upgrade_costs 
ADD FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
ADD FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE;

ALTER TABLE research_costs 
DROP FOREIGN KEY IF EXISTS research_costs_ibfk_1,
DROP FOREIGN KEY IF EXISTS research_costs_ibfk_2;

ALTER TABLE research_costs 
ADD FOREIGN KEY (research_id) REFERENCES researches(id) ON DELETE CASCADE,
ADD FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE;

-- 4. Creare indici per ottimizzare le performance
CREATE INDEX IF NOT EXISTS idx_building_production ON building_resource_production(building_id);
CREATE INDEX IF NOT EXISTS idx_building_upgrade_costs ON building_upgrade_costs(building_id);
CREATE INDEX IF NOT EXISTS idx_research_costs ON research_costs(research_id);
CREATE INDEX IF NOT EXISTS idx_troop_costs ON troop_training_costs(troop_id);
CREATE INDEX IF NOT EXISTS idx_magical_beast_costs ON magical_beasts_resource_cost(beast_id);

-- 5. Aggiungere tabella per i costi di mantenimento delle creature magiche
CREATE TABLE IF NOT EXISTS magical_beasts_maintenance_cost (
  id INT AUTO_INCREMENT PRIMARY KEY,
  beast_id INT NOT NULL,
  resource_id INT NOT NULL,
  maintenance_cost_per_hour DECIMAL(10,2) NOT NULL,
  UNIQUE(beast_id, resource_id),
  FOREIGN KEY (beast_id) REFERENCES magical_beasts(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

CREATE INDEX idx_magical_beast_maintenance ON magical_beasts_maintenance_cost(beast_id);

-- 6. Aggiungere commenti per documentare le tabelle
ALTER TABLE building_resource_production COMMENT = 'Gestisce la produzione di risorse degli edifici per livello';
ALTER TABLE building_upgrade_costs COMMENT = 'Gestisce i costi di upgrade degli edifici per livello';
ALTER TABLE research_costs COMMENT = 'Gestisce i costi delle ricerche per livello';
ALTER TABLE troop_training_costs COMMENT = 'Gestisce i costi di addestramento delle truppe';
ALTER TABLE magical_beasts_resource_cost COMMENT = 'Gestisce i costi di evocazione delle creature magiche';
ALTER TABLE magical_beasts_maintenance_cost COMMENT = 'Gestisce i costi di mantenimento orario delle creature magiche';