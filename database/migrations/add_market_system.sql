-- Migrazione per aggiungere il sistema mercato
-- Data: 2024
-- Descrizione: Aggiunge tabelle per gestire offerte e transazioni del mercato

USE waynar;

-- Tabella per le offerte del mercato
CREATE TABLE IF NOT EXISTS market_offers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seller_id INT NOT NULL,
  buyer_id INT NULL,
  offer_type ENUM('resource', 'troop', 'magical_beast') NOT NULL,
  
  -- Risorse offerte
  offered_resource_id INT NULL,
  offered_quantity DECIMAL(15,2) NULL,
  
  -- Truppe offerte
  offered_troop_id INT NULL,
  offered_troop_quantity INT NULL,
  
  -- Bestie magiche offerte
  offered_beast_id INT NULL,
  offered_beast_quantity INT NULL,
  
  -- Risorse richieste
  requested_resource_id INT NULL,
  requested_quantity DECIMAL(15,2) NULL,
  
  -- Truppe richieste
  requested_troop_id INT NULL,
  requested_troop_quantity INT NULL,
  
  -- Bestie magiche richieste
  requested_beast_id INT NULL,
  requested_beast_quantity INT NULL,
  
  status ENUM('active', 'completed', 'cancelled', 'expired') DEFAULT 'active',
  expires_at DATETIME NULL,
  completed_at DATETIME NULL,
  description TEXT NULL,
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  FOREIGN KEY (seller_id) REFERENCES players(id) ON DELETE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES players(id) ON DELETE SET NULL,
  FOREIGN KEY (offered_resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (requested_resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (offered_troop_id) REFERENCES troops(id) ON DELETE CASCADE,
  FOREIGN KEY (requested_troop_id) REFERENCES troops(id) ON DELETE CASCADE,
  FOREIGN KEY (offered_beast_id) REFERENCES magical_beasts(id) ON DELETE CASCADE,
  FOREIGN KEY (requested_beast_id) REFERENCES magical_beasts(id) ON DELETE CASCADE,
  
  -- Indici per performance
  INDEX idx_market_offers_seller (seller_id),
  INDEX idx_market_offers_buyer (buyer_id),
  INDEX idx_market_offers_status (status),
  INDEX idx_market_offers_type (offer_type),
  INDEX idx_market_offers_expires (expires_at),
  INDEX idx_market_offers_created (created_at)
);

-- Tabella per le transazioni del mercato
CREATE TABLE IF NOT EXISTS market_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  offer_id INT NOT NULL,
  seller_id INT NOT NULL,
  buyer_id INT NOT NULL,
  transaction_type ENUM('resource', 'troop', 'magical_beast') NOT NULL,
  
  -- Dettagli degli oggetti scambiati (JSON)
  exchanged_items JSON NOT NULL COMMENT 'JSON contenente i dettagli degli oggetti scambiati',
  
  -- Valore totale della transazione
  total_value DECIMAL(15,2) NULL COMMENT 'Valore totale stimato della transazione',
  
  status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
  completed_at DATETIME NULL,
  notes TEXT NULL,
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  FOREIGN KEY (offer_id) REFERENCES market_offers(id) ON DELETE CASCADE,
  FOREIGN KEY (seller_id) REFERENCES players(id) ON DELETE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES players(id) ON DELETE CASCADE,
  
  -- Indici per performance
  INDEX idx_market_transactions_offer (offer_id),
  INDEX idx_market_transactions_seller (seller_id),
  INDEX idx_market_transactions_buyer (buyer_id),
  INDEX idx_market_transactions_status (status),
  INDEX idx_market_transactions_type (transaction_type),
  INDEX idx_market_transactions_completed (completed_at)
);

-- Inserimento di dati di esempio per testare il sistema
-- (Opzionale - solo per sviluppo)

-- Esempio di offerta di risorse
INSERT INTO market_offers (
  seller_id, 
  offer_type, 
  offered_resource_id, 
  offered_quantity, 
  requested_resource_id, 
  requested_quantity,
  description,
  expires_at
) VALUES (
  1, -- seller_id (assumendo che esista un player con id 1)
  'resource',
  1, -- offered_resource_id (assumendo che esista una risorsa con id 1)
  1000.00,
  2, -- requested_resource_id (assumendo che esista una risorsa con id 2)
  500.00,
  'Scambio oro per legno - ottimo affare!',
  DATE_ADD(NOW(), INTERVAL 24 HOUR)
);

COMMIT;