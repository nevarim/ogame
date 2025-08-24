-- Tabella di relazione player-creature
CREATE TABLE IF NOT EXISTS player_creatures (
  player_id INT NOT NULL,
  creature_id INT NOT NULL,
  quantity INT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (player_id, creature_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (creature_id) REFERENCES creatures(id)
);

-- Tabella di relazione player-troop
CREATE TABLE IF NOT EXISTS player_troops (
  player_id INT NOT NULL,
  troop_id INT NOT NULL,
  quantity INT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (player_id, troop_id),
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (troop_id) REFERENCES troops(id)
);