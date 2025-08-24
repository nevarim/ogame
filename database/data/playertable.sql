-- Schema del database Waynar
CREATE DATABASE IF NOT EXISTS waynar;
USE waynar;

-- Tabella delle razze (necessaria per la foreign key in players)
CREATE TABLE IF NOT EXISTS races (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  playable BOOLEAN DEFAULT true,
  traits JSON NOT NULL,
  resource_modifiers JSON,
  combat_modifiers JSON,
  lastUpdate DATETIME DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabella dei giocatori
CREATE TABLE IF NOT EXISTS players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  race_id INT NOT NULL,
  level INT DEFAULT 1,
  experience_points INT DEFAULT 0,
  lastUpdate DATETIME DEFAULT CURRENT_TIMESTAMP,
  status ENUM('online', 'offline', 'in_battaglia') DEFAULT 'offline',
  last_update DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_admin BOOLEAN DEFAULT false,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (race_id) REFERENCES races(id)
);