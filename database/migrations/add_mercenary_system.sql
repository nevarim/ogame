-- Migrazione per aggiungere dati mercenari al sistema esistente
-- Data: 2025-01-25

START TRANSACTION;

-- Creazione tabella per razze non giocabili (se non esiste)
CREATE TABLE IF NOT EXISTS non_playable_races (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    lore TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Inserimento delle razze non giocabili
INSERT IGNORE INTO non_playable_races (name, description, lore) VALUES
('Tengu', 'Creature alate con abilità magiche e marziali', 'I Tengu sono antichi spiriti delle montagne, maestri del vento e della spada. Offrono i loro servizi come mercenari in cambio di oro e rispetto.'),
('Hobgoblin', 'Guerrieri disciplinati e tattici', 'Gli Hobgoblin sono una razza militaristica che vive per la guerra e la conquista. Le loro legioni mercenarie sono famose per la disciplina ferrea.'),
('Tiefling', 'Discendenti infernali con poteri oscuri', 'I Tiefling portano il sangue dei diavoli nelle loro vene. Molti si dedicano al mercenariato per sfuggire ai pregiudizi della società.'),
('Dragonborn', 'Discendenti dei draghi con grande forza', 'I Dragonborn combinano la saggezza antica dei draghi con la forza fisica. Sono mercenari costosi ma incredibilmente efficaci.'),
('Githyanki', 'Guerrieri psionici del piano astrale', 'I Githyanki sono una razza di guerrieri psionici che viaggiano tra i piani. Offrono i loro servizi in cambio di conoscenze arcane e ricchezze.');

-- Inserimento delle truppe mercenarie Tengu
INSERT IGNORE INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, description) VALUES
('Spadaccino Tengu', 'Tengu', 'fanteria', 85, 70, 8, 30, '["Volo", "Attacco Rapido"]', 'Guerriero Tengu esperto nella spada, capace di attacchi aerei devastanti'),
('Ombra Alata', 'Tengu', 'volante', 60, 50, 12, 25, '["Invisibilità", "Volo"]', 'Spia Tengu specializzata in ricognizione e sabotaggio'),
('Evocatore delle Tempeste', 'Tengu', 'magico', 95, 40, 6, 20, '["Controllo del Vento", "Fulmine"]', 'Mago Tengu che controlla i venti e scatena tempeste'),
('Esploratore Celeste', 'Tengu', 'arcieri', 75, 55, 10, 35, '["Tiro di Precisione", "Volo"]', 'Arciere Tengu con vista acuta e mobilità aerea'),
('Guerriero del Vento', 'Tengu', 'fanteria', 90, 80, 7, 40, '["Raffica di Vento", "Resistenza Magica"]', 'Guerriero Tengu veterano con controllo elementale'),
('Assassino Piumato', 'Tengu', 'fanteria', 110, 45, 11, 15, '["Attacco Furtivo", "Volo Silenzioso"]', 'Assassino Tengu letale e silenzioso');

-- Inserimento delle truppe mercenarie Hobgoblin
INSERT IGNORE INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, description) VALUES
('Legionario Hobgoblin', 'Hobgoblin', 'fanteria', 80, 90, 5, 50, '["Formazione", "Disciplina Ferrea"]', 'Soldato Hobgoblin addestrato nelle tattiche di legione'),
('Lanciere d\'Assedio', 'Hobgoblin', 'assedio', 70, 85, 4, 60, '["Anti-Cavalleria", "Muro di Lance"]', 'Specialista Hobgoblin nell\'uso di lance lunghe per assedi'),
('Tattico di Guerra', 'Hobgoblin', 'fanteria', 60, 75, 6, 45, '["Comando", "Strategia"]', 'Ufficiale Hobgoblin esperto in tattiche militari'),
('Balestriere Pesante', 'Hobgoblin', 'arcieri', 85, 60, 5, 35, '["Tiro Penetrante", "Ricarica Rapida"]', 'Balestriere Hobgoblin con balestra pesante'),
('Ingegnere d\'Assedio', 'Hobgoblin', 'assedio', 50, 70, 3, 70, '["Costruzione", "Demolizione"]', 'Ingegnere Hobgoblin specializzato in macchine d\'assedio'),
('Guardia d\'Elite', 'Hobgoblin', 'fanteria', 95, 100, 4, 55, '["Guardia del Corpo", "Resistenza"]', 'Guardia Hobgoblin d\'elite con armatura pesante');

-- Inserimento delle truppe mercenarie Tiefling
INSERT IGNORE INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, description) VALUES
('Stregone Infernale', 'Tiefling', 'magico', 100, 50, 6, 25, '["Fuoco Infernale", "Resistenza al Fuoco"]', 'Stregone Tiefling che padroneggia la magia infernale'),
('Guardiano delle Fiamme', 'Tiefling', 'fanteria', 85, 80, 6, 45, '["Aura di Fuoco", "Immunità al Fuoco"]', 'Guerriero Tiefling avvolto dalle fiamme'),
('Cavaliere Infernale', 'Tiefling', 'cavalleria', 105, 75, 9, 50, '["Carica Infernale", "Terrore"]', 'Cavaliere Tiefling su destriero infernale'),
('Piromante Oscuro', 'Tiefling', 'magico', 120, 40, 5, 20, '["Esplosione di Fuoco", "Magia Oscura"]', 'Mago Tiefling specializzato in distruzione'),
('Lama dell\'Ombra', 'Tiefling', 'fanteria', 95, 55, 9, 30, '["Teletrasporto Oscuro", "Veleno"]', 'Assassino Tiefling che si muove tra le ombre'),
('Cacciatore di Anime', 'Tiefling', 'arcieri', 90, 50, 8, 35, '["Frecce Maledette", "Drenaggio Vita"]', 'Arciere Tiefling che caccia le anime dei nemici');

-- Inserimento delle truppe mercenarie Dragonborn
INSERT IGNORE INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, description) VALUES
('Guerriero Draconico', 'Dragonborn', 'fanteria', 100, 95, 6, 55, '["Soffio Draconico", "Scaglie Resistenti"]', 'Guerriero Dragonborn con eredità draconica'),
('Paladino del Drago', 'Dragonborn', 'cavalleria', 90, 110, 5, 60, '["Benedizione Draconica", "Guarigione"]', 'Paladino Dragonborn benedetto dai draghi'),
('Mago Draconico', 'Dragonborn', 'magico', 110, 60, 5, 30, '["Magia Draconica", "Metamagia"]', 'Mago Dragonborn con antica saggezza draconica'),
('Berserker Draconico', 'Dragonborn', 'fanteria', 120, 70, 7, 40, '["Furia Draconica", "Rigenerazione"]', 'Berserker Dragonborn in preda alla furia ancestrale');

-- Inserimento delle truppe mercenarie Githyanki
INSERT IGNORE INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, description) VALUES
('Guerriero Psionico', 'Githyanki', 'fanteria', 90, 85, 7, 45, '["Lama Psionica", "Telecinesi"]', 'Guerriero Githyanki con poteri psionici'),
('Cavaliere Astrale', 'Githyanki', 'cavalleria', 105, 80, 10, 50, '["Viaggio Astrale", "Lama Argentata"]', 'Cavaliere Githyanki che cavalca attraverso i piani'),
('Inquisitore Mentale', 'Githyanki', 'magico', 85, 70, 6, 35, '["Lettura della Mente", "Controllo Mentale"]', 'Inquisitore Githyanki che scruta le menti nemiche'),
('Assassino Astrale', 'Githyanki', 'fanteria', 110, 60, 9, 25, '["Teletrasporto Astrale", "Lama Psionica"]', 'Assassino Githyanki che colpisce dal piano astrale');

-- Inserimento dei costi per le truppe Tengu
-- Usando gli ID corretti: oro=17, cristalli=20, ferro=21, legno=19
INSERT IGNORE INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Spadaccino Tengu: oro 150, cristalli 50
((SELECT id FROM mercenary_troops WHERE name = 'Spadaccino Tengu'), 17, 150.00),
((SELECT id FROM mercenary_troops WHERE name = 'Spadaccino Tengu'), 20, 50.00),
-- Ombra Alata: oro 130, cristalli 60
((SELECT id FROM mercenary_troops WHERE name = 'Ombra Alata'), 17, 130.00),
((SELECT id FROM mercenary_troops WHERE name = 'Ombra Alata'), 20, 60.00),
-- Evocatore delle Tempeste: oro 180, cristalli 90
((SELECT id FROM mercenary_troops WHERE name = 'Evocatore delle Tempeste'), 17, 180.00),
((SELECT id FROM mercenary_troops WHERE name = 'Evocatore delle Tempeste'), 20, 90.00),
-- Esploratore Celeste: oro 110, legno 40
((SELECT id FROM mercenary_troops WHERE name = 'Esploratore Celeste'), 17, 110.00),
((SELECT id FROM mercenary_troops WHERE name = 'Esploratore Celeste'), 19, 40.00),
-- Guerriero del Vento: oro 140, ferro 70
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero del Vento'), 17, 140.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero del Vento'), 21, 70.00),
-- Assassino Piumato: oro 200, cristalli 80
((SELECT id FROM mercenary_troops WHERE name = 'Assassino Piumato'), 17, 200.00),
((SELECT id FROM mercenary_troops WHERE name = 'Assassino Piumato'), 20, 80.00);

-- Inserimento dei costi per le truppe Hobgoblin
INSERT IGNORE INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Legionario Hobgoblin: ferro 120, oro 100
((SELECT id FROM mercenary_troops WHERE name = 'Legionario Hobgoblin'), 21, 120.00),
((SELECT id FROM mercenary_troops WHERE name = 'Legionario Hobgoblin'), 17, 100.00),
-- Lanciere d'Assedio: ferro 150, legno 100
((SELECT id FROM mercenary_troops WHERE name = 'Lanciere d\'Assedio'), 21, 150.00),
((SELECT id FROM mercenary_troops WHERE name = 'Lanciere d\'Assedio'), 19, 100.00),
-- Tattico di Guerra: oro 130, ferro 80
((SELECT id FROM mercenary_troops WHERE name = 'Tattico di Guerra'), 17, 130.00),
((SELECT id FROM mercenary_troops WHERE name = 'Tattico di Guerra'), 21, 80.00),
-- Balestriere Pesante: legno 110, ferro 90
((SELECT id FROM mercenary_troops WHERE name = 'Balestriere Pesante'), 19, 110.00),
((SELECT id FROM mercenary_troops WHERE name = 'Balestriere Pesante'), 21, 90.00),
-- Ingegnere d'Assedio: legno 140, ferro 120
((SELECT id FROM mercenary_troops WHERE name = 'Ingegnere d\'Assedio'), 19, 140.00),
((SELECT id FROM mercenary_troops WHERE name = 'Ingegnere d\'Assedio'), 21, 120.00),
-- Guardia d'Elite: ferro 160, oro 120
((SELECT id FROM mercenary_troops WHERE name = 'Guardia d\'Elite'), 21, 160.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guardia d\'Elite'), 17, 120.00);

-- Inserimento dei costi per le truppe Tiefling
INSERT IGNORE INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Stregone Infernale: cristalli 180, oro 120
((SELECT id FROM mercenary_troops WHERE name = 'Stregone Infernale'), 20, 180.00),
((SELECT id FROM mercenary_troops WHERE name = 'Stregone Infernale'), 17, 120.00),
-- Guardiano delle Fiamme: ferro 140, cristalli 100
((SELECT id FROM mercenary_troops WHERE name = 'Guardiano delle Fiamme'), 21, 140.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guardiano delle Fiamme'), 20, 100.00),
-- Cavaliere Infernale: oro 180, cristalli 160
((SELECT id FROM mercenary_troops WHERE name = 'Cavaliere Infernale'), 17, 180.00),
((SELECT id FROM mercenary_troops WHERE name = 'Cavaliere Infernale'), 20, 160.00),
-- Piromante Oscuro: cristalli 220, oro 140
((SELECT id FROM mercenary_troops WHERE name = 'Piromante Oscuro'), 20, 220.00),
((SELECT id FROM mercenary_troops WHERE name = 'Piromante Oscuro'), 17, 140.00),
-- Lama dell'Ombra: ferro 160, cristalli 140
((SELECT id FROM mercenary_troops WHERE name = 'Lama dell\'Ombra'), 21, 160.00),
((SELECT id FROM mercenary_troops WHERE name = 'Lama dell\'Ombra'), 20, 140.00),
-- Cacciatore di Anime: legno 150, cristalli 170
((SELECT id FROM mercenary_troops WHERE name = 'Cacciatore di Anime'), 19, 150.00),
((SELECT id FROM mercenary_troops WHERE name = 'Cacciatore di Anime'), 20, 170.00);

-- Inserimento dei costi per le truppe Dragonborn
INSERT IGNORE INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Guerriero Draconico: oro 200, ferro 150
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero Draconico'), 17, 200.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero Draconico'), 21, 150.00),
-- Paladino del Drago: oro 250, cristalli 200
((SELECT id FROM mercenary_troops WHERE name = 'Paladino del Drago'), 17, 250.00),
((SELECT id FROM mercenary_troops WHERE name = 'Paladino del Drago'), 20, 200.00),
-- Mago Draconico: cristalli 300, oro 180
((SELECT id FROM mercenary_troops WHERE name = 'Mago Draconico'), 20, 300.00),
((SELECT id FROM mercenary_troops WHERE name = 'Mago Draconico'), 17, 180.00),
-- Berserker Draconico: ferro 180, oro 160
((SELECT id FROM mercenary_troops WHERE name = 'Berserker Draconico'), 21, 180.00),
((SELECT id FROM mercenary_troops WHERE name = 'Berserker Draconico'), 17, 160.00);

-- Inserimento dei costi per le truppe Githyanki
INSERT IGNORE INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Guerriero Psionico: cristalli 160, ferro 120
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero Psionico'), 20, 160.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero Psionico'), 21, 120.00),
-- Cavaliere Astrale: oro 220, cristalli 180
((SELECT id FROM mercenary_troops WHERE name = 'Cavaliere Astrale'), 17, 220.00),
((SELECT id FROM mercenary_troops WHERE name = 'Cavaliere Astrale'), 20, 180.00),
-- Inquisitore Mentale: cristalli 250, oro 150
((SELECT id FROM mercenary_troops WHERE name = 'Inquisitore Mentale'), 20, 250.00),
((SELECT id FROM mercenary_troops WHERE name = 'Inquisitore Mentale'), 17, 150.00),
-- Assassino Astrale: cristalli 200, oro 180
((SELECT id FROM mercenary_troops WHERE name = 'Assassino Astrale'), 20, 200.00),
((SELECT id FROM mercenary_troops WHERE name = 'Assassino Astrale'), 17, 180.00);

-- Note: Market offers will be added when the market system is fully implemented

COMMIT;