-- Tabella delle creature
CREATE TABLE IF NOT EXISTS creatures (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  raceId INT NOT NULL,
  tipo ENUM('terrestre', 'volante', 'acquatico', 'etereo') NOT NULL,
  livelloPotere INT DEFAULT 1,
  statistiche JSON,
  abilitaMagiche JSON,
  costiEvocazione JSON,
  tempoEvocazione INT NOT NULL DEFAULT 60,
  durata INT,
  requisitiRicerca JSON,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (raceId) REFERENCES races(id)
);