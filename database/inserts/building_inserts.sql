-- Inserimento dati edifici per tutte le razze
INSERT INTO buildings (name, type, race, description, resourceProduction, resourceStorage, resourceCost, combatBonus, buildTime, status)
VALUES
-- Edifici di produzione Umani
('Segheria Magica', 'production', 'umani', 'Produce legname incantato con magia umana', '{"legname_incantato": 10}', '{}', '{"minerale_runico": 100, "cristalli_magici": 50}', '{}', 800, 'inactive'),
('Miniera Versatile', 'production', 'umani', 'Estrae minerali runici e cristalli', '{"minerale_runico": 8, "cristalli_magici": 4}', '{}', '{"legname_incantato": 150, "monete_oro": 100}', '{}', 1000, 'inactive'),
('Fattoria Mistica', 'production', 'umani', 'Coltiva viveri esotici', '{"viveri_esotici": 12}', '{}', '{"legname_incantato": 80, "cristalli_magici": 40}', '{}', 600, 'inactive'),
('Biblioteca Arcana', 'production', 'umani', 'Genera conoscenza arcana', '{"conoscenza_arcana": 6}', '{}', '{"cristalli_magici": 200, "monete_oro": 150}', '{}', 1200, 'inactive'),
('Laboratorio Alchemico', 'production', 'umani', 'Sintetizza pozioni ed elisir magici', '{"essenza_spirituale": 3}', '{}', '{"cristalli_magici": 250, "conoscenza_arcana": 100}', '{}', 1400, 'inactive'),

-- Edifici militari Umani
('Caserma Tattica', 'military', 'umani', 'Centro di addestramento truppe specializzate', '{}', '{}', '{"minerale_runico": 200, "monete_oro": 150}', '{"training_speed": 0.15, "troop_power": 0.1}', 1200, 'inactive'),
('Fortezza Umana', 'military', 'umani', 'Fortificazione difensiva avanzata', '{}', '{}', '{"minerale_runico": 300, "legname_incantato": 200}', '{"defense": 0.2, "garrison_size": 0.15}', 1500, 'inactive'),
('Stalla dei Grifoni', 'military', 'umani', 'Alleva e addestra grifoni da guerra', '{}', '{}', '{"cristalli_magici": 350, "viveri_esotici": 200}', '{"flying_mount_power": 0.25, "aerial_combat": 0.2}', 1800, 'inactive'),
('Campo di Addestramento Avanzato', 'military', 'umani', 'Centro specializzato per unità d\'élite', '{}', '{}', '{"minerale_runico": 250, "conoscenza_arcana": 150}', '{"elite_training": 0.2, "special_abilities": 0.15}', 1600, 'inactive'),
('Torre di Guardia', 'military', 'umani', 'Sistema di difesa e sorveglianza magica', '{}', '{}', '{"cristalli_magici": 200, "minerale_runico": 150}', '{"detection_range": 0.3, "defensive_magic": 0.2}', 1300, 'inactive'),

-- Edifici magici Umani
('Torre del Mago', 'magic', 'umani', 'Aumenta la potenza magica e la ricerca', '{}', '{}', '{"cristalli_magici": 300, "conoscenza_arcana": 150}', '{"magic_power": 0.2, "research_speed": 0.1}', 1000, 'inactive'),
('Accademia Arcana', 'magic', 'umani', 'Centro di formazione magica avanzata', '{}', '{}', '{"cristalli_magici": 400, "conoscenza_arcana": 200}', '{"spell_power": 0.25, "mana_regen": 0.15}', 1400, 'inactive'),
('Laboratorio di Ricerca Avanzata', 'magic', 'umani', 'Centro di ricerca per tecnologie magiche avanzate', '{}', '{}', '{"cristalli_magici": 450, "essenza_spirituale": 200}', '{"research_efficiency": 0.3, "tech_advancement": 0.2}', 1700, 'inactive'),
('Santuario dell\'Evocazione', 'magic', 'umani', 'Permette l\'evocazione di creature magiche potenti', '{}', '{}', '{"cristalli_magici": 500, "essenza_spirituale": 250}', '{"summoning_power": 0.3, "creature_control": 0.25}', 2000, 'inactive'),
('Nexus Arcano', 'magic', 'umani', 'Amplifica e coordina tutti gli effetti magici', '{}', '{}', '{"cristalli_magici": 600, "conoscenza_arcana": 300}', '{"magic_amplification": 0.35, "spell_coordination": 0.25}', 2200, 'inactive'),

-- Edifici di produzione Elfi
('Boschetto Sacro', 'production', 'elfi', 'Coltiva alberi magici per legname incantato', '{"legname_incantato": 15}', '{}', '{"cristalli_magici": 120, "viveri_esotici": 60}', '{}', 900, 'inactive'),
('Miniera Cristallina', 'production', 'elfi', 'Estrae cristalli magici puri', '{"cristalli_magici": 10}', '{}', '{"legname_incantato": 180, "monete_oro": 120}', '{}', 1100, 'inactive'),
('Giardino delle Fate', 'production', 'elfi', 'Produce viveri magici speciali', '{"viveri_esotici": 14}', '{}', '{"legname_incantato": 100, "cristalli_magici": 50}', '{}', 700, 'inactive'),
('Osservatorio Astrale', 'production', 'elfi', 'Raccoglie influsso astrale', '{"influsso_astrale": 4}', '{}', '{"cristalli_magici": 300, "conoscenza_arcana": 100}', '{}', 1500, 'inactive'),

-- Edifici militari Elfi
('Campo di Tiro', 'military', 'elfi', 'Addestra arcieri d\'élite', '{}', '{}', '{"legname_incantato": 250, "cristalli_magici": 150}', '{"ranged_damage": 0.2, "accuracy": 0.15}', 1100, 'inactive'),
('Bastione Silvano', 'military', 'elfi', 'Fortezza naturale potenziata magicamente', '{}', '{}', '{"legname_incantato": 350, "cristalli_magici": 200}', '{"defense": 0.25, "nature_resistance": 0.2}', 1400, 'inactive'),

-- Edifici magici Elfi
('Santuario Naturale', 'magic', 'elfi', 'Potenzia la magia della natura', '{}', '{}', '{"cristalli_magici": 350, "influsso_astrale": 100}', '{"nature_magic": 0.25}', 1300, 'inactive'),
('Circolo Druidico', 'magic', 'elfi', 'Centro di potere naturale e astrale', '{}', '{}', '{"cristalli_magici": 450, "influsso_astrale": 150}', '{"nature_magic": 0.3, "healing_power": 0.2}', 1600, 'inactive'),

-- Edifici di produzione Nani
('Miniera Profonda', 'production', 'nani', 'Estrae grandi quantità di minerale runico', '{"minerale_runico": 15}', '{}', '{"legname_incantato": 200, "monete_oro": 150}', '{}', 1000, 'inactive'),
('Fucina Runica', 'production', 'nani', 'Forgia e raffina cristalli magici', '{"cristalli_magici": 8}', '{}', '{"minerale_runico": 150, "monete_oro": 100}', '{}', 1200, 'inactive'),
('Distilleria Nanica', 'production', 'nani', 'Produce viveri e bevande magiche', '{"viveri_esotici": 10}', '{}', '{"minerale_runico": 80, "cristalli_magici": 40}', '{}', 800, 'inactive'),
('Camera degli Spiriti', 'production', 'nani', 'Accumula essenza spirituale', '{"essenza_spirituale": 5}', '{}', '{"cristalli_magici": 250, "conoscenza_arcana": 80}', '{}', 1400, 'inactive'),

-- Edifici militari Nani
('Arsenale Nanico', 'military', 'nani', 'Produce armi e armature potenziate', '{}', '{}', '{"minerale_runico": 300, "cristalli_magici": 200}', '{"armor": 0.2, "weapon_power": 0.15}', 1400, 'inactive'),
('Fortezza Montana', 'military', 'nani', 'Inespugnabile fortezza sotterranea', '{}', '{}', '{"minerale_runico": 400, "cristalli_magici": 250}', '{"defense": 0.3, "siege_resistance": 0.25}', 1700, 'inactive'),

-- Edifici magici Nani
('Camera delle Rune', 'magic', 'nani', 'Centro di incantamento runico', '{}', '{}', '{"cristalli_magici": 400, "essenza_spirituale": 150}', '{"rune_power": 0.3}', 1600, 'inactive'),
('Forge Mistiche', 'magic', 'nani', 'Combina artigianato e magia runica', '{}', '{}', '{"minerale_runico": 350, "essenza_spirituale": 200}', '{"enchanting_power": 0.25, "crafting_speed": 0.2}', 1800, 'inactive'),

-- Edifici di produzione Halfling
('Fattoria Abbondante', 'production', 'halfling', 'Produce grandi quantità di viveri', '{"viveri_esotici": 18}', '{}', '{"legname_incantato": 100, "minerale_runico": 50}', '{}', 700, 'inactive'),
('Mercato Fortunato', 'production', 'halfling', 'Genera monete d\'oro attraverso il commercio', '{"monete_oro": 12}', '{}', '{"viveri_esotici": 150, "cristalli_magici": 80}', '{}', 900, 'inactive'),
('Giardino Rigoglioso', 'production', 'halfling', 'Coltiva erbe e piante magiche', '{"cristalli_magici": 6}', '{}', '{"viveri_esotici": 120, "monete_oro": 100}', '{}', 800, 'inactive'),
('Bottega dell\'Artigiano', 'production', 'halfling', 'Produce oggetti magici di qualità', '{"conoscenza_arcana": 4}', '{}', '{"legname_incantato": 150, "cristalli_magici": 100}', '{}', 1000, 'inactive'),

-- Edifici militari Halfling
('Rifugio Difensivo', 'military', 'halfling', 'Sistema di tunnel e trappole difensive', '{}', '{}', '{"legname_incantato": 200, "minerale_runico": 150}', '{"evasion": 0.25, "trap_efficiency": 0.2}', 1000, 'inactive'),
('Gilda dei Ladri', 'military', 'halfling', 'Centro di addestramento furtivo', '{}', '{}', '{"monete_oro": 250, "cristalli_magici": 150}', '{"stealth": 0.3, "critical_chance": 0.15}', 1200, 'inactive'),

-- Edifici magici Halfling
('Cerchio della Fortuna', 'magic', 'halfling', 'Aumenta la fortuna e la prosperità', '{}', '{}', '{"cristalli_magici": 300, "monete_oro": 200}', '{"luck": 0.25, "resource_bonus": 0.15}', 1100, 'inactive'),
('Focolare Mistico', 'magic', 'halfling', 'Centro di magia domestica e protezione', '{}', '{}', '{"cristalli_magici": 250, "viveri_esotici": 150}', '{"protection_magic": 0.2, "healing_efficiency": 0.2}', 1300, 'inactive'),

-- Edifici di produzione Gnomi
('Laboratorio Alchemico', 'production', 'gnomi', 'Produce cristalli magici raffinati', '{"cristalli_magici": 12}', '{}', '{"minerale_runico": 180, "conoscenza_arcana": 100}', '{}', 1100, 'inactive'),
('Officina Arcana', 'production', 'gnomi', 'Genera conoscenza attraverso esperimenti', '{"conoscenza_arcana": 8}', '{}', '{"cristalli_magici": 250, "monete_oro": 150}', '{}', 1300, 'inactive'),
('Estrattore Etereo', 'production', 'gnomi', 'Raccoglie essenza spirituale', '{"essenza_spirituale": 6}', '{}', '{"cristalli_magici": 300, "minerale_runico": 150}', '{}', 1400, 'inactive'),
('Generatore di Energia', 'production', 'gnomi', 'Produce energia magica concentrata', '{"influsso_astrale": 5}', '{}', '{"cristalli_magici": 350, "conoscenza_arcana": 200}', '{}', 1600, 'inactive'),

-- Edifici militari Gnomi
('Bunker Tecnologico', 'military', 'gnomi', 'Struttura difensiva automatizzata', '{}', '{}', '{"minerale_runico": 350, "cristalli_magici": 250}', '{"defense": 0.25, "automation_efficiency": 0.2}', 1500, 'inactive'),
('Fabbrica di Automi', 'military', 'gnomi', 'Produce costrutti da combattimento', '{}', '{}', '{"minerale_runico": 400, "conoscenza_arcana": 200}', '{"construct_power": 0.3, "repair_speed": 0.15}', 1700, 'inactive'),

-- Edifici magici Gnomi
('Centrale di Ricerca', 'magic', 'gnomi', 'Centro di ricerca magica avanzata', '{}', '{}', '{"cristalli_magici": 450, "conoscenza_arcana": 250}', '{"research_efficiency": 0.3, "invention_speed": 0.2}', 1600, 'inactive'),
('Amplificatore Arcano', 'magic', 'gnomi', 'Potenzia tutti gli effetti magici', '{}', '{}', '{"cristalli_magici": 500, "essenza_spirituale": 200}', '{"magic_amplification": 0.35, "energy_efficiency": 0.25}', 1800, 'inactive'),

-- Magazzini Umani
('Magazzino Rinforzato', 'storage', 'umani', 'Stoccaggio sicuro per risorse base', '{}', '{"legname_incantato": 2000, "minerale_runico": 2000, "cristalli_magici": 1000}', '{"legname_incantato": 100, "minerale_runico": 100}', '{}', 600, 'inactive'),
('Volta Arcana', 'storage', 'umani', 'Conserva risorse magiche avanzate', '{}', '{"conoscenza_arcana": 1000, "essenza_spirituale": 500}', '{"cristalli_magici": 200, "minerale_runico": 150}', '{}', 900, 'inactive'),

-- Magazzini Elfi
('Rifugio Naturale', 'storage', 'elfi', 'Magazzino in armonia con la natura', '{}', '{"legname_incantato": 2500, "viveri_esotici": 2000, "cristalli_magici": 1200}', '{"legname_incantato": 150, "cristalli_magici": 80}', '{}', 700, 'inactive'),
('Sanctum Astrale', 'storage', 'elfi', 'Preserva energie magiche pure', '{}', '{"influsso_astrale": 800, "conoscenza_arcana": 1200}', '{"cristalli_magici": 250, "legname_incantato": 120}', '{}', 1000, 'inactive'),

-- Magazzini Nani
('Caveau Rinforzato', 'storage', 'nani', 'Deposito sotterraneo ultra-sicuro', '{}', '{"minerale_runico": 3000, "cristalli_magici": 1500, "monete_oro": 2000}', '{"minerale_runico": 200, "cristalli_magici": 100}', '{}', 800, 'inactive'),
('Cripta degli Spiriti', 'storage', 'nani', 'Conservazione di energie spirituali', '{}', '{"essenza_spirituale": 1000, "conoscenza_arcana": 1500}', '{"minerale_runico": 180, "cristalli_magici": 150}', '{}', 1100, 'inactive'),

-- Magazzini Halfling
('Dispensa Magica', 'storage', 'halfling', 'Magazzino ottimizzato per viveri e risorse', '{}', '{"viveri_esotici": 2500, "monete_oro": 2000, "cristalli_magici": 1000}', '{"legname_incantato": 120, "minerale_runico": 80}', '{}', 500, 'inactive'),
('Nascondiglio Segreto', 'storage', 'halfling', 'Deposito nascosto per oggetti preziosi', '{}', '{"conoscenza_arcana": 800, "essenza_spirituale": 600}', '{"cristalli_magici": 150, "monete_oro": 100}', '{}', 700, 'inactive'),

-- Magazzini Gnomi
('Deposito Caotico', 'storage', 'gnomi', 'Magazzino con sistema di organizzazione unico', '{}', '{"cristalli_magici": 2000, "essenza_spirituale": 1000, "conoscenza_arcana": 1500}', '{"minerale_runico": 150, "cristalli_magici": 120}', '{}', 600, 'inactive'),
('Laboratorio di Stoccaggio', 'storage', 'gnomi', 'Conservazione sperimentale di energie magiche', '{}', '{"influsso_astrale": 1000, "essenza_spirituale": 800}', '{"cristalli_magici": 200, "conoscenza_arcana": 100}', '{}', 900, 'inactive');