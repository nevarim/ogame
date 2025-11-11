-- Inserimento delle truppe mercenarie e dei loro costi
USE waynar;

-- Inserimento delle truppe mercenarie Tengu
INSERT INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, training_time, description) VALUES
('Spadaccino Tengu', 'tengu', 'fanteria', 85, 45, 90, 30, '["Attacco Rapido", "Schivata Aerea"]', 45, 'Uccelli umanoidi agili e rapidi, eccellenti come assassini o scout.'),
('Ombra Alata', 'tengu', 'volante', 70, 40, 100, 25, '["Volo Silenzioso", "Attacco a Sorpresa"]', 40, 'Unità volante furtiva specializzata in attacchi a sorpresa.'),
('Evocatore delle Tempeste', 'tengu', 'magico', 90, 35, 85, 20, '["Controllo dei Venti", "Fulmine Guidato"]', 55, 'Potente mago che controlla i venti e i fulmini.'),
('Esploratore Celeste', 'tengu', 'arcieri', 60, 30, 95, 35, '["Vista Acuta", "Ricognizione Aerea"]', 35, 'Arciere specializzato in ricognizione e tiro di precisione.'),
('Guerriero del Vento', 'tengu', 'fanteria', 75, 55, 80, 40, '["Raffica di Colpi", "Parata Agile"]', 50, 'Guerriero versatile che sfrutta la velocità del vento.'),
('Assassino Piumato', 'tengu', 'fanteria', 95, 25, 95, 15, '["Colpo Letale", "Mimetismo Aereo"]', 60, 'Assassino letale specializzato in eliminazioni silenziose.');

-- Inserimento delle truppe mercenarie Hobgoblin
INSERT INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, training_time, description) VALUES
('Legionario Hobgoblin', 'hobgoblin', 'fanteria', 70, 85, 60, 50, '["Formazione a Scudo", "Disciplina Militare"]', 55, 'Guerrieri disciplinati, specializzati in tattiche di gruppo e assedi.'),
('Lanciere d\'Assedio', 'hobgoblin', 'assedio', 90, 70, 45, 60, '["Sfondamento", "Tattiche d\'Assedio"]', 65, 'Specialista negli assedi e nella distruzione delle fortificazioni.'),
('Tattico di Guerra', 'hobgoblin', 'fanteria', 65, 75, 55, 45, '["Comando Tattico", "Coordinamento"]', 50, 'Comandante esperto in tattiche militari avanzate.'),
('Balestriere Pesante', 'hobgoblin', 'arcieri', 85, 50, 50, 35, '["Tiro Perforante", "Mira Precisa"]', 45, 'Balestriere con armatura pesante e grande precisione.'),
('Ingegnere d\'Assedio', 'hobgoblin', 'assedio', 60, 80, 40, 70, '["Costruzione Rapida", "Riparazione"]', 70, 'Ingegnere specializzato nella costruzione e riparazione di macchine da guerra.'),
('Guardia d\'Elite', 'hobgoblin', 'fanteria', 80, 90, 50, 55, '["Resistenza Superiore", "Contrattacco"]', 60, 'Guardia d\'élite con resistenza e abilità difensive superiori.');

-- Inserimento delle truppe mercenarie Tiefling
INSERT INTO mercenary_troops (name, mercenary_race, tipo, attack_stat, defense_stat, speed_stat, cargo_stat, special_abilities, training_time, description) VALUES
('Stregone Infernale', 'tiefling', 'magico', 95, 40, 70, 25, '["Fuoco Infernale", "Maledizione Oscura"]', 65, 'Umanoidi con sangue demoniaco, capaci di magie oscure e fuoco infernale.'),
('Guardiano delle Fiamme', 'tiefling', 'fanteria', 80, 85, 65, 45, '["Aura Infernale", "Resistenza al Fuoco"]', 60, 'Guerriero protetto da fiamme infernali.'),
('Cavaliere Infernale', 'tiefling', 'cavalleria', 90, 75, 80, 50, '["Carica Infuocata", "Terrore Demoniaco"]', 70, 'Cavaliere demoniaco che cavalca attraverso le fiamme.'),
('Piromante Oscuro', 'tiefling', 'magico', 100, 35, 60, 20, '["Esplosione Infernale", "Muro di Fuoco"]', 75, 'Mago specializzato nella magia del fuoco infernale.'),
('Lama dell\'Ombra', 'tiefling', 'fanteria', 85, 60, 85, 30, '["Colpo Oscuro", "Furtività Demoniaca"]', 55, 'Guerriero furtivo che combatte nelle ombre.'),
('Cacciatore di Anime', 'tiefling', 'arcieri', 88, 45, 75, 35, '["Freccia Infernale", "Marchio del Cacciatore"]', 65, 'Arciere che caccia le anime dei nemici.');

-- Inserimento dei costi per le truppe Tengu
-- Assumendo che oro=1, cristalli=2 come resource_id
INSERT INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Spadaccino Tengu: oro 150, cristalli 50
((SELECT id FROM mercenary_troops WHERE name = 'Spadaccino Tengu'), 1, 150.00),
((SELECT id FROM mercenary_troops WHERE name = 'Spadaccino Tengu'), 2, 50.00),
-- Ombra Alata: oro 130, cristalli 60
((SELECT id FROM mercenary_troops WHERE name = 'Ombra Alata'), 1, 130.00),
((SELECT id FROM mercenary_troops WHERE name = 'Ombra Alata'), 2, 60.00),
-- Evocatore delle Tempeste: oro 180, cristalli 90
((SELECT id FROM mercenary_troops WHERE name = 'Evocatore delle Tempeste'), 1, 180.00),
((SELECT id FROM mercenary_troops WHERE name = 'Evocatore delle Tempeste'), 2, 90.00),
-- Esploratore Celeste: oro 120, cristalli 40
((SELECT id FROM mercenary_troops WHERE name = 'Esploratore Celeste'), 1, 120.00),
((SELECT id FROM mercenary_troops WHERE name = 'Esploratore Celeste'), 2, 40.00),
-- Guerriero del Vento: oro 140, cristalli 45
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero del Vento'), 1, 140.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guerriero del Vento'), 2, 45.00),
-- Assassino Piumato: oro 170, cristalli 70
((SELECT id FROM mercenary_troops WHERE name = 'Assassino Piumato'), 1, 170.00),
((SELECT id FROM mercenary_troops WHERE name = 'Assassino Piumato'), 2, 70.00);

-- Inserimento dei costi per le truppe Hobgoblin
-- Assumendo che ferro=3, legno=4 come resource_id
INSERT INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Legionario Hobgoblin: ferro 160, oro 120
((SELECT id FROM mercenary_troops WHERE name = 'Legionario Hobgoblin'), 3, 160.00),
((SELECT id FROM mercenary_troops WHERE name = 'Legionario Hobgoblin'), 1, 120.00),
-- Lanciere d'Assedio: ferro 200, legno 150
((SELECT id FROM mercenary_troops WHERE name = 'Lanciere d\'Assedio'), 3, 200.00),
((SELECT id FROM mercenary_troops WHERE name = 'Lanciere d\'Assedio'), 4, 150.00),
-- Tattico di Guerra: oro 140, ferro 130
((SELECT id FROM mercenary_troops WHERE name = 'Tattico di Guerra'), 1, 140.00),
((SELECT id FROM mercenary_troops WHERE name = 'Tattico di Guerra'), 3, 130.00),
-- Balestriere Pesante: legno 170, ferro 110
((SELECT id FROM mercenary_troops WHERE name = 'Balestriere Pesante'), 4, 170.00),
((SELECT id FROM mercenary_troops WHERE name = 'Balestriere Pesante'), 3, 110.00),
-- Ingegnere d'Assedio: ferro 180, legno 160
((SELECT id FROM mercenary_troops WHERE name = 'Ingegnere d\'Assedio'), 3, 180.00),
((SELECT id FROM mercenary_troops WHERE name = 'Ingegnere d\'Assedio'), 4, 160.00),
-- Guardia d'Elite: ferro 190, oro 150
((SELECT id FROM mercenary_troops WHERE name = 'Guardia d\'Elite'), 3, 190.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guardia d\'Elite'), 1, 150.00);

-- Inserimento dei costi per le truppe Tiefling
INSERT INTO mercenary_troops_resource_cost (mercenary_troop_id, resource_id, base_cost) VALUES
-- Stregone Infernale: cristalli 200, oro 150
((SELECT id FROM mercenary_troops WHERE name = 'Stregone Infernale'), 2, 200.00),
((SELECT id FROM mercenary_troops WHERE name = 'Stregone Infernale'), 1, 150.00),
-- Guardiano delle Fiamme: ferro 170, cristalli 130
((SELECT id FROM mercenary_troops WHERE name = 'Guardiano delle Fiamme'), 3, 170.00),
((SELECT id FROM mercenary_troops WHERE name = 'Guardiano delle Fiamme'), 2, 130.00),
-- Cavaliere Infernale: ferro 190, cristalli 160
((SELECT id FROM mercenary_troops WHERE name = 'Cavaliere Infernale'), 3, 190.00),
((SELECT id FROM mercenary_troops WHERE name = 'Cavaliere Infernale'), 2, 160.00),
-- Piromante Oscuro: cristalli 220, oro 140
((SELECT id FROM mercenary_troops WHERE name = 'Piromante Oscuro'), 2, 220.00),
((SELECT id FROM mercenary_troops WHERE name = 'Piromante Oscuro'), 1, 140.00),
-- Lama dell'Ombra: ferro 160, cristalli 140
((SELECT id FROM mercenary_troops WHERE name = 'Lama dell\'Ombra'), 3, 160.00),
((SELECT id FROM mercenary_troops WHERE name = 'Lama dell\'Ombra'), 2, 140.00),
-- Cacciatore di Anime: legno 150, cristalli 170
((SELECT id FROM mercenary_troops WHERE name = 'Cacciatore di Anime'), 4, 150.00),
((SELECT id FROM mercenary_troops WHERE name = 'Cacciatore di Anime'), 2, 170.00);