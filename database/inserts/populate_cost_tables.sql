-- Script per popolare le tabelle dei costi con i dati esistenti
USE waynar;

-- Popolare troop_training_costs con i dati delle truppe regolari
-- Assumendo che oro=1, ferro=3, legno=4, cristalli=2 come resource_id

-- Truppe Umane
INSERT INTO troop_training_costs (troop_id, resource_id, base_cost) VALUES
-- Guerriero: oro 50, ferro 30
((SELECT id FROM troops WHERE name = 'Guerriero'), 1, 50.00),
((SELECT id FROM troops WHERE name = 'Guerriero'), 3, 30.00),
-- Arciere: oro 40, legno 25
((SELECT id FROM troops WHERE name = 'Arciere'), 1, 40.00),
((SELECT id FROM troops WHERE name = 'Arciere'), 4, 25.00),
-- Cavaliere: oro 80, ferro 60
((SELECT id FROM troops WHERE name = 'Cavaliere'), 1, 80.00),
((SELECT id FROM troops WHERE name = 'Cavaliere'), 3, 60.00),
-- Mago: oro 70, cristalli 50
((SELECT id FROM troops WHERE name = 'Mago'), 1, 70.00),
((SELECT id FROM troops WHERE name = 'Mago'), 2, 50.00),
-- Catapulta: oro 120, legno 100, ferro 80
((SELECT id FROM troops WHERE name = 'Catapulta'), 1, 120.00),
((SELECT id FROM troops WHERE name = 'Catapulta'), 4, 100.00),
((SELECT id FROM troops WHERE name = 'Catapulta'), 3, 80.00);

-- Truppe Elfiche
INSERT INTO troop_training_costs (troop_id, resource_id, base_cost) VALUES
-- Guardiano Elfico: oro 55, legno 40
((SELECT id FROM troops WHERE name = 'Guardiano Elfico'), 1, 55.00),
((SELECT id FROM troops WHERE name = 'Guardiano Elfico'), 4, 40.00),
-- Arciere Elfico: oro 45, legno 35
((SELECT id FROM troops WHERE name = 'Arciere Elfico'), 1, 45.00),
((SELECT id FROM troops WHERE name = 'Arciere Elfico'), 4, 35.00),
-- Cavaliere del Bosco: oro 85, legno 70
((SELECT id FROM troops WHERE name = 'Cavaliere del Bosco'), 1, 85.00),
((SELECT id FROM troops WHERE name = 'Cavaliere del Bosco'), 4, 70.00),
-- Druido: oro 75, cristalli 60, legno 30
((SELECT id FROM troops WHERE name = 'Druido'), 1, 75.00),
((SELECT id FROM troops WHERE name = 'Druido'), 2, 60.00),
((SELECT id FROM troops WHERE name = 'Druido'), 4, 30.00),
-- Treant: oro 150, legno 120, cristalli 80
((SELECT id FROM troops WHERE name = 'Treant'), 1, 150.00),
((SELECT id FROM troops WHERE name = 'Treant'), 4, 120.00),
((SELECT id FROM troops WHERE name = 'Treant'), 2, 80.00);

-- Truppe Naniche
INSERT INTO troop_training_costs (troop_id, resource_id, base_cost) VALUES
-- Guerriero Nanico: oro 60, ferro 50
((SELECT id FROM troops WHERE name = 'Guerriero Nanico'), 1, 60.00),
((SELECT id FROM troops WHERE name = 'Guerriero Nanico'), 3, 50.00),
-- Balestriere Nanico: oro 50, ferro 40, legno 20
((SELECT id FROM troops WHERE name = 'Balestriere Nanico'), 1, 50.00),
((SELECT id FROM troops WHERE name = 'Balestriere Nanico'), 3, 40.00),
((SELECT id FROM troops WHERE name = 'Balestriere Nanico'), 4, 20.00),
-- Berserker: oro 90, ferro 70
((SELECT id FROM troops WHERE name = 'Berserker'), 1, 90.00),
((SELECT id FROM troops WHERE name = 'Berserker'), 3, 70.00),
-- Ingegnere: oro 80, ferro 60, cristalli 40
((SELECT id FROM troops WHERE name = 'Ingegnere'), 1, 80.00),
((SELECT id FROM troops WHERE name = 'Ingegnere'), 3, 60.00),
((SELECT id FROM troops WHERE name = 'Ingegnere'), 2, 40.00),
-- Cannone: oro 200, ferro 150, cristalli 100
((SELECT id FROM troops WHERE name = 'Cannone'), 1, 200.00),
((SELECT id FROM troops WHERE name = 'Cannone'), 3, 150.00),
((SELECT id FROM troops WHERE name = 'Cannone'), 2, 100.00);

-- Truppe Orchesche
INSERT INTO troop_training_costs (troop_id, resource_id, base_cost) VALUES
-- Guerriero Orco: oro 45, ferro 35
((SELECT id FROM troops WHERE name = 'Guerriero Orco'), 1, 45.00),
((SELECT id FROM troops WHERE name = 'Guerriero Orco'), 3, 35.00),
-- Arciere Orco: oro 35, legno 30
((SELECT id FROM troops WHERE name = 'Arciere Orco'), 1, 35.00),
((SELECT id FROM troops WHERE name = 'Arciere Orco'), 4, 30.00),
-- Lupo Gigante: oro 70, ferro 40
((SELECT id FROM troops WHERE name = 'Lupo Gigante'), 1, 70.00),
((SELECT id FROM troops WHERE name = 'Lupo Gigante'), 3, 40.00),
-- Sciamano: oro 65, cristalli 45
((SELECT id FROM troops WHERE name = 'Sciamano'), 1, 65.00),
((SELECT id FROM troops WHERE name = 'Sciamano'), 2, 45.00),
-- Catapulta Orchesca: oro 110, legno 90, ferro 70
((SELECT id FROM troops WHERE name = 'Catapulta Orchesca'), 1, 110.00),
((SELECT id FROM troops WHERE name = 'Catapulta Orchesca'), 4, 90.00),
((SELECT id FROM troops WHERE name = 'Catapulta Orchesca'), 3, 70.00);

-- Popolare magical_beasts_resource_cost con i dati delle creature magiche
-- Creature di livello base
INSERT INTO magical_beasts_resource_cost (beast_id, resource_id, base_cost) VALUES
-- Drago di Fuoco: oro 500, cristalli 300, ferro 200
((SELECT id FROM magical_beasts WHERE name = 'Drago di Fuoco'), 1, 500.00),
((SELECT id FROM magical_beasts WHERE name = 'Drago di Fuoco'), 2, 300.00),
((SELECT id FROM magical_beasts WHERE name = 'Drago di Fuoco'), 3, 200.00),
-- Fenice: oro 400, cristalli 350
((SELECT id FROM magical_beasts WHERE name = 'Fenice'), 1, 400.00),
((SELECT id FROM magical_beasts WHERE name = 'Fenice'), 2, 350.00),
-- Grifone: oro 300, ferro 150, legno 100
((SELECT id FROM magical_beasts WHERE name = 'Grifone'), 1, 300.00),
((SELECT id FROM magical_beasts WHERE name = 'Grifone'), 3, 150.00),
((SELECT id FROM magical_beasts WHERE name = 'Grifone'), 4, 100.00),
-- Unicorno: oro 350, cristalli 250, legno 150
((SELECT id FROM magical_beasts WHERE name = 'Unicorno'), 1, 350.00),
((SELECT id FROM magical_beasts WHERE name = 'Unicorno'), 2, 250.00),
((SELECT id FROM magical_beasts WHERE name = 'Unicorno'), 4, 150.00),
-- Idra: oro 450, cristalli 200, ferro 250
((SELECT id FROM magical_beasts WHERE name = 'Idra'), 1, 450.00),
((SELECT id FROM magical_beasts WHERE name = 'Idra'), 2, 200.00),
((SELECT id FROM magical_beasts WHERE name = 'Idra'), 3, 250.00),
-- Basilisco: oro 380, cristalli 280
((SELECT id FROM magical_beasts WHERE name = 'Basilisco'), 1, 380.00),
((SELECT id FROM magical_beasts WHERE name = 'Basilisco'), 2, 280.00);

-- Popolare magical_beasts_maintenance_cost per i costi di mantenimento
INSERT INTO magical_beasts_maintenance_cost (beast_id, resource_id, maintenance_cost_per_hour) VALUES
-- Drago di Fuoco: oro 5.0/ora, cristalli 2.0/ora
((SELECT id FROM magical_beasts WHERE name = 'Drago di Fuoco'), 1, 5.00),
((SELECT id FROM magical_beasts WHERE name = 'Drago di Fuoco'), 2, 2.00),
-- Fenice: oro 4.0/ora, cristalli 3.0/ora
((SELECT id FROM magical_beasts WHERE name = 'Fenice'), 1, 4.00),
((SELECT id FROM magical_beasts WHERE name = 'Fenice'), 2, 3.00),
-- Grifone: oro 3.0/ora, ferro 1.5/ora
((SELECT id FROM magical_beasts WHERE name = 'Grifone'), 1, 3.00),
((SELECT id FROM magical_beasts WHERE name = 'Grifone'), 3, 1.50),
-- Unicorno: oro 3.5/ora, cristalli 2.5/ora
((SELECT id FROM magical_beasts WHERE name = 'Unicorno'), 1, 3.50),
((SELECT id FROM magical_beasts WHERE name = 'Unicorno'), 2, 2.50),
-- Idra: oro 4.5/ora, cristalli 2.0/ora
((SELECT id FROM magical_beasts WHERE name = 'Idra'), 1, 4.50),
((SELECT id FROM magical_beasts WHERE name = 'Idra'), 2, 2.00),
-- Basilisco: oro 3.8/ora, cristalli 2.8/ora
((SELECT id FROM magical_beasts WHERE name = 'Basilisco'), 1, 3.80),
((SELECT id FROM magical_beasts WHERE name = 'Basilisco'), 2, 2.80);