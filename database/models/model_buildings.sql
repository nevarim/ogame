-- Tabella degli edifici
CREATE TABLE IF NOT EXISTS buildings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  race ENUM('umani', 'elfi', 'nani', 'halfling', 'gnomi', 'mezzelfi', 'mezzorchi') NOT NULL,
  level INT DEFAULT 0,
  maxLevel INT DEFAULT 10,
  description TEXT,
  resourceProduction JSON,
  resourceStorage JSON,
  combatBonus JSON,
  requirements JSON,
  buildTime INT NOT NULL,
  status ENUM('inactive', 'building', 'active') DEFAULT 'inactive',
  constructionStartTime DATETIME,
  player_Id INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (player_Id) REFERENCES players(id)
);}