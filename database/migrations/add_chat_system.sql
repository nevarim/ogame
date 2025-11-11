-- Migration per aggiungere il sistema chat alleanze e messaggi privati
-- Eseguire questo script per aggiungere le funzionalità di chat

START TRANSACTION;

-- Tabella Chat Alleanza
CREATE TABLE IF NOT EXISTS alliance_chat (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alliance_id INT NOT NULL,
    player_id INT NOT NULL,
    message TEXT NOT NULL,
    message_type ENUM('text', 'system', 'announcement') DEFAULT 'text',
    
    -- Metadati messaggio
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (alliance_id) REFERENCES alliances(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
    
    INDEX idx_alliance_chat_alliance (alliance_id, created_at DESC),
    INDEX idx_alliance_chat_player (player_id),
    INDEX idx_alliance_chat_type (alliance_id, message_type)
);

-- Tabella Conversazioni Private
CREATE TABLE IF NOT EXISTS private_conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    participant1_id INT NOT NULL,
    participant2_id INT NOT NULL,
    
    -- Stato conversazione
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Ultimo messaggio per ordinamento
    last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_message_preview TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (participant1_id) REFERENCES players(id) ON DELETE CASCADE,
    FOREIGN KEY (participant2_id) REFERENCES players(id) ON DELETE CASCADE,
    
    -- Assicura che non ci siano conversazioni duplicate (participant1_id deve essere sempre minore di participant2_id)
    UNIQUE KEY unique_conversation (participant1_id, participant2_id),
    CHECK (participant1_id < participant2_id),
    
    INDEX idx_conversation_participant1 (participant1_id, last_message_at DESC),
    INDEX idx_conversation_participant2 (participant2_id, last_message_at DESC)
);

-- Tabella Messaggi Privati
CREATE TABLE IF NOT EXISTS private_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    message TEXT NOT NULL,
    
    -- Stato messaggio
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (conversation_id) REFERENCES private_conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES players(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES players(id) ON DELETE CASCADE,
    
    INDEX idx_private_messages_conversation (conversation_id, created_at DESC),
    INDEX idx_private_messages_sender (sender_id),
    INDEX idx_private_messages_receiver (receiver_id, is_read),
    INDEX idx_private_messages_unread (receiver_id, is_read, created_at)
);

-- Tabella Blocchi Utenti (per messaggi privati)
CREATE TABLE IF NOT EXISTS player_blocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    blocker_id INT NOT NULL,
    blocked_id INT NOT NULL,
    reason VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (blocker_id) REFERENCES players(id) ON DELETE CASCADE,
    FOREIGN KEY (blocked_id) REFERENCES players(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_block (blocker_id, blocked_id),
    INDEX idx_player_blocks_blocker (blocker_id),
    INDEX idx_player_blocks_blocked (blocked_id)
);

-- Trigger per aggiornare last_message_at nelle conversazioni
DELIMITER //
CREATE TRIGGER update_conversation_last_message
    AFTER INSERT ON private_messages
    FOR EACH ROW
BEGIN
    UPDATE private_conversations 
    SET 
        last_message_at = NEW.created_at,
        last_message_preview = LEFT(NEW.message, 100)
    WHERE id = NEW.conversation_id;
END//
DELIMITER ;

-- Trigger per contare messaggi non letti
DELIMITER //
CREATE TRIGGER mark_message_read
    AFTER UPDATE ON private_messages
    FOR EACH ROW
BEGIN
    IF OLD.is_read = FALSE AND NEW.is_read = TRUE THEN
        UPDATE private_messages 
        SET read_at = CURRENT_TIMESTAMP 
        WHERE id = NEW.id;
    END IF;
END//
DELIMITER ;

COMMIT;

-- Inserimento dati di test (opzionale)
-- INSERT INTO alliance_chat (alliance_id, player_id, message, message_type) 
-- VALUES (1, 1, 'Benvenuti nella chat dell\'alleanza!', 'announcement');

SELECT 'Sistema chat alleanze e messaggi privati creato con successo!' as status;