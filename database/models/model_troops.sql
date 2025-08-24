-- Tabella delle truppe
CREATE TABLE IF NOT EXISTS troops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  raceId INT NOT NULL,
  tipo ENUM('fanteria', 'arcieri', 'cavalleria', 'assedio', 'volante', 'magico') NOT NULL,
  costo JSON,
  statistiche JSON,
  abilitaSpeciali JSON,
  requisitiRicerca JSON,
  requisitiEdifici JSON,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (raceId) REFERENCES races(id)
);