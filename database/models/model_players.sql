-- Tabella dei giocatori
CREATE TABLE IF NOT EXISTS players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  raceId INT NOT NULL,
  level INT DEFAULT 1,
  experience_points INT DEFAULT 0,
  status ENUM('online', 'offline', 'in_battaglia') DEFAULT 'offline',
  lastUpdate DATETIME DEFAULT CURRENT_TIMESTAMP,
  isAdmin BOOLEAN DEFAULT false,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (raceId) REFERENCES races(id)
);