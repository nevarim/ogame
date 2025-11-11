-- Migrazione per aggiungere il sistema di notifiche
-- Data: 2024
-- Descrizione: Aggiunge la tabella notifications per gestire le notifiche degli eventi completati

USE waynar;

-- Creazione della tabella notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  type ENUM(
    'building_completed',
    'training_completed', 
    'research_completed',
    'combat_result',
    'resource_full',
    'attack_incoming',
    'general'
  ) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSON DEFAULT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_player_notifications (player_id),
  INDEX idx_unread_notifications (player_id, is_read),
  INDEX idx_notification_type (type),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Commento sulla tabella
ALTER TABLE notifications COMMENT = 'Tabella per gestire le notifiche degli eventi di gioco';

-- Verifica che la tabella sia stata creata correttamente
SELECT 'Tabella notifications creata con successo' AS status;

-- Esempio di inserimento di una notifica di test (opzionale)
-- INSERT INTO notifications (player_id, type, title, message, data) 
-- VALUES (1, 'general', 'Benvenuto!', 'Benvenuto nel sistema di notifiche!', '{}');

COMMIT;