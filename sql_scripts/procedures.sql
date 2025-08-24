DROP PROCEDURE IF EXISTS insert_races;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_races`()
BEGIN
    -- Inizio della transazione
    DECLARE azione_eseguita BOOLEAN DEFAULT FALSE;
    START TRANSACTION;
    
    -- Umani
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'umani') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Umani', 'umani', 'Versatili e adattabili, gli umani eccellono in diplomazia e commercio.',
                true, '{"diplomazia": 2, "commercio": 2, "adattabilità": 2}',
                '{"monete_oro": 1.2, "conoscenza_arcana": 1.1}',
                '{"attacco": 1.0, "difesa": 1.0, "vita": 1.0}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Elfi
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'elfi') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Elfi', 'elfi', 'Antichi custodi delle foreste, maestri della magia naturale e dell''arceria.',
                true, '{"magia_naturale": 2, "arceria": 2, "longevità": 2}',
                '{"legname_incantato": 1.3, "cristalli_magici": 1.2}',
                '{"attacco": 1.2, "difesa": 0.8, "vita": 1.0}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Nani
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'nani') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Nani', 'nani', 'Abili artigiani e minatori, esperti nella lavorazione dei metalli.',
                true, '{"artigianato": 2, "miniera": 2, "resistenza": 2}',
                '{"minerale_runico": 1.3, "monete_oro": 1.1}',
                '{"attacco": 0.9, "difesa": 1.3, "vita": 1.2}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Halfling
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'halfling') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Halfling', 'halfling', 'Piccoli ma astuti, i Halfling sono noti per la loro furtività e fortuna straordinaria.',
                true, '{"furtività": 2, "fortuna": 2, "agilità": 2}',
                '{"viveri_esotici": 1.3, "monete_oro": 1.2}',
                '{"attacco": 0.8, "difesa": 1.1, "vita": 0.9}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Gnomi
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'gnomi') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Gnomi', 'gnomi', 'Inventori geniali e maestri dell''ingegneria arcana.',
                true, '{"ingegneria": 3, "intelletto": 2, "inventiva": 1}',
                '{"cristalli_magici": 1.4, "conoscenza_arcana": 1.3}',
                '{"attacco": 0.7, "difesa": 1.0, "vita": 0.8}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Mezzelfi
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'mezzelfi') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Mezzelfi', 'mezzelfi', 'Uniscono la versatilità umana con la grazia elfica.',
                true, '{"adattabilità": 2, "diplomazia": 1, "magia_naturale": 1}',
                '{"cristalli_magici": 1.1, "monete_oro": 1.1}',
                '{"attacco": 1.1, "difesa": 0.9, "vita": 1.0}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Mezzorchi
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'mezzorchi') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Mezzorchi', 'mezzorchi', 'Combinano la forza orchesca con l''intelligenza umana.',
                true, '{"forza": 2, "resistenza": 1, "adattabilità": 1}',
                '{"minerale_runico": 1.2, "viveri_esotici": 1.1}',
                '{"attacco": 1.3, "difesa": 1.1, "vita": 1.2}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Razze non giocabili
    
    -- Tengu
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'tengu') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Tengu', 'tengu', 'Misteriosi uomini-corvo, maestri delle arti marziali e della magia del vento.',
                false, '{"arti_marziali": 3, "magia_aria": 2, "saggezza": 1}',
                NULL,
                '{"attacco": 1.3, "difesa": 1.0, "vita": 0.9}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Hobgoblin
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'hobgoblin') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Hobgoblin', 'hobgoblin', 'Guerrieri disciplinati e strateghi militari.',
                false, '{"tattica": 3, "disciplina": 2, "comando": 1}',
                NULL,
                '{"attacco": 1.2, "difesa": 1.2, "vita": 1.1}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Tiefling
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'tiefling') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Tiefling', 'tiefling', 'Discendenti di demoni con affinità per la magia oscura.',
                false, '{"magia_oscura": 3, "carisma": 2, "astuzia": 1}',
                NULL,
                '{"attacco": 1.3, "difesa": 0.9, "vita": 1.0}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    -- Aasimar
    IF NOT EXISTS (SELECT 1 FROM races WHERE code = 'aasimar') THEN
        INSERT INTO races (name, code, description, playable, traits, resource_modifiers, combat_modifiers, status)
        VALUES ('Aasimar', 'aasimar', 'Una razza benedetta dal divino, discendente da esseri celestiali. Gli Aasimar sono dotati di una naturale affinità con la luce e la magia sacra.',
                true, '{"celestial_heritage": true, "light_affinity": true, "divine_blessing": true}',
                '{"light_crystals": 1.2, "mana": 1.1}',
                '{"holy_damage": 1.15, "magic_resistance": 1.1}', 'active');
        SET azione_eseguita = TRUE;
    END IF;

    COMMIT;

    IF azione_eseguita THEN
        SELECT 'success' AS result;
    ELSE
        SELECT 'no action' AS result;
    END IF;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS insert_resources;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_resources`()
BEGIN
    DECLARE azione_eseguita BOOLEAN DEFAULT FALSE;
    START TRANSACTION;

    -- Monete d'Oro
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'monete_oro') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Monete d\'Oro', 'monete_oro', 'Valuta principale per il commercio e le transazioni.', 'valuta');
        SET azione_eseguita = TRUE;
    END IF;

    -- Conoscenza Arcana
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'conoscenza_arcana') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Conoscenza Arcana', 'conoscenza_arcana', 'Risorsa utilizzata per magie e ricerche avanzate.', 'magia');
        SET azione_eseguita = TRUE;
    END IF;

    -- Legname Incantato
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'legname_incantato') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Legname Incantato', 'legname_incantato', 'Materiale raro per costruzioni e oggetti magici.', 'materiale');
        SET azione_eseguita = TRUE;
    END IF;

    -- Cristalli Magici
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'cristalli_magici') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Cristalli Magici', 'cristalli_magici', 'Cristalli utilizzati per incantesimi e tecnologie.', 'magia');
        SET azione_eseguita = TRUE;
    END IF;

    -- Minerale Runico
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'minerale_runico') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Minerale Runico', 'minerale_runico', 'Minerale prezioso per forgiare armi e armature.', 'materiale');
        SET azione_eseguita = TRUE;
    END IF;

    -- Viveri Esotici
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'viveri_esotici') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Viveri Esotici', 'viveri_esotici', 'Cibo raro che aumenta la felicità e la salute.', 'cibo');
        SET azione_eseguita = TRUE;
    END IF;

    -- Light Crystals
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'light_crystals') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Light Crystals', 'light_crystals', 'Cristalli di luce usati per magie sacre.', 'magia');
        SET azione_eseguita = TRUE;
    END IF;

    -- Mana
    IF NOT EXISTS (SELECT 1 FROM resources WHERE code = 'mana') THEN
        INSERT INTO resources (name, code, description, type)
        VALUES ('Mana', 'mana', 'Energia magica universale.', 'magia');
        SET azione_eseguita = TRUE;
    END IF;

    COMMIT;

    IF azione_eseguita THEN
        SELECT 'success' AS result;
    ELSE
        SELECT 'no action' AS result;
    END IF;
END$$
DELIMITER ;


DROP PROCEDURE IF EXISTS insert_researches_all;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_all`()
BEGIN
    CALL insert_researches_umani();
    CALL insert_researches_elfi();
    CALL insert_researches_nani();
    CALL insert_researches_halfling();
    CALL insert_researches_gnomi();
    CALL insert_researches_mezzelfi();
    CALL insert_researches_mezzorchi();
    CALL insert_researches_aasimar();
END$$
DELIMITER ;


DROP PROCEDURE IF EXISTS insert_researches_elfi;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_elfi`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'elfi';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza elfi non trovata';
    END IF;
    -- Ricerca 1-10: Magia Naturale e Arceria
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Magia delle Foreste', 'Permette il controllo della vegetazione.', NULL, race_id),
    ('Tiro Preciso', 'Aumenta la precisione degli arcieri.', NULL, race_id),
    ('Empatia Animale', 'Permette di comunicare con gli animali.', NULL, race_id),
    ('Camuffamento Naturale', 'Aumenta la furtività nelle foreste.', NULL, race_id),
    ('Archi Incantati', 'Sblocca armi magiche a distanza.', NULL, race_id),
    ('Crescita Accelerata', 'Accelera la crescita delle piante.', NULL, race_id),
    ('Visione Notturna', 'Permette di vedere al buio.', NULL, race_id),
    ('Frecce Magiche', 'Aumenta il danno degli attacchi a distanza.', NULL, race_id),
    ('Protezione Arborea', 'Aumenta la difesa nelle foreste.', NULL, race_id),
    ('Gestione Risorse Naturali', 'Ottimizza la raccolta di risorse.', NULL, race_id);
    -- Ricerca 11-20: Società e Magia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Feste della Luna', 'Aumenta la felicità della popolazione.', NULL, race_id),
    ('Alleanze Silvane', 'Migliora le relazioni con altre razze.', NULL, race_id),
    ('Tecniche di Guarigione', 'Accelera la guarigione delle unità.', NULL, race_id),
    ('Rune di Protezione', 'Aumenta la resistenza magica.', NULL, race_id),
    ('Gestione Magazzini', 'Aumenta la capacità di stoccaggio.', NULL, race_id),
    ('Addestramento Scout', 'Sblocca unità di esploratori.', NULL, race_id),
    ('Magia della Natura', 'Permette l\'uso di incantesimi naturali.', NULL, race_id),
    ('Tecniche di Mediazione', 'Accelera la risoluzione dei conflitti.', NULL, race_id),
    ('Commercio di Erbe', 'Aumenta le entrate dalla vendita di erbe.', NULL, race_id),
    ('Difesa Collettiva', 'Migliora la risposta agli attacchi.', NULL, race_id);
    -- Ricerca 21-30: Militare, Economia e Produzione
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Addestramento Arcieri', 'Migliora le capacità delle truppe a distanza.', NULL, race_id),
    ('Tecniche di Costruzione Leggera', 'Accelera la costruzione di edifici.', NULL, race_id),
    ('Mercati Incantati', 'Permette la vendita di prodotti magici.', NULL, race_id),
    ('Gestione Foreste', 'Ottimizza la raccolta di legname.', NULL, race_id),
    ('Difesa Magica', 'Aumenta la protezione contro la magia.', NULL, race_id),
    ('Tecniche di Rigenerazione', 'Accelera la guarigione delle strutture.', NULL, race_id),
    ('Addestramento Diplomatico', 'Migliora la leadership delle unità.', NULL, race_id),
    ('Tecniche di Camuffamento', 'Aumenta la furtività delle strutture.', NULL, race_id),
    ('Feste dell\'Arceria', 'Aumenta la produttività durante le celebrazioni.', NULL, race_id),
    ('Addestramento Specialisti', 'Migliora le capacità delle unità speciali.', NULL, race_id);
END$$
DELIMITER ;




DROP PROCEDURE IF EXISTS insert_researches_halfling;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_halfling`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'halfling';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza halfling non trovata';
    END IF;
    
    -- Ricerca 1-10: Furtività e Fortuna
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Camminata Silenziosa', 'Aumenta la furtività delle unità.', NULL, race_id),
    ('Mani Leste', 'Migliora le abilità di borseggio.', NULL, race_id),
    ('Occhio Attento', 'Aumenta la percezione dei dettagli.', NULL, race_id),
    ('Fortuna Sfacciata', 'Aumenta le probabilità di eventi positivi.', NULL, race_id),
    ('Scaltrezza', 'Migliora la capacità di evitare trappole.', NULL, race_id),
    ('Fuga Rapida', 'Permette una ritirata più veloce.', NULL, race_id),
    ('Colpo Fortunato', 'Aumenta la probabilità di colpi critici.', NULL, race_id),
    ('Nascondiglio Perfetto', 'Permette di nascondere risorse.', NULL, race_id),
    ('Sorte Benevola', 'Riduce le perdite in caso di sconfitta.', NULL, race_id),
    ('Agilità Felina', 'Aumenta la velocità di movimento.', NULL, race_id);
    
    -- Ricerca 11-20: Economia e Società
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Commercio Locale', 'Migliora gli scambi tra villaggi.', NULL, race_id),
    ('Gestione Dispense', 'Ottimizza la conservazione dei viveri.', NULL, race_id),
    ('Feste Tradizionali', 'Aumenta la felicità della popolazione.', NULL, race_id),
    ('Cucina Halfling', 'Migliora la produzione di cibo.', NULL, race_id),
    ('Mercati Itineranti', 'Permette la creazione di mercati mobili.', NULL, race_id),
    ('Solidarietà di Villaggio', 'Aumenta la coesione sociale.', NULL, race_id),
    ('Raccolta Erbe', 'Permette la raccolta di erbe rare.', NULL, race_id),
    ('Artigianato Leggero', 'Permette la creazione di oggetti leggeri.', NULL, race_id),
    ('Gestione Magazzini', 'Aumenta la capacità di stoccaggio.', NULL, race_id),
    ('Educazione Popolare', 'Migliora la formazione dei cittadini.', NULL, race_id);
    
    -- Ricerca 21-30: Difesa, Militare e Magia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Trappole Casalinghe', 'Permette la costruzione di trappole semplici.', NULL, race_id),
    ('Difesa Improvvisata', 'Aumenta la resistenza delle strutture.', NULL, race_id),
    ('Addestramento Scout', 'Sblocca unità di esploratori.', NULL, race_id),
    ('Tattiche di Evasione', 'Riduce i danni subiti in battaglia.', NULL, race_id),
    ('Magia della Fortuna', 'Aumenta la fortuna in combattimento.', NULL, race_id),
    ('Incantesimi di Camuffamento', 'Permette di nascondere le truppe.', NULL, race_id),
    ('Difesa Collettiva', 'Migliora la risposta agli attacchi.', NULL, race_id),
    ('Addestramento Fionde', 'Sblocca armi a distanza leggere.', NULL, race_id),
    ('Riti di Prosperità', 'Aumenta la produzione durante le feste.', NULL, race_id),
    ('Protezione Spiritosa', 'Riduce gli effetti negativi della magia.', NULL, race_id);
END$$
DELIMITER ;



DROP PROCEDURE IF EXISTS insert_researches_gnomi;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_gnomi`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'gnomi';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza gnomi non trovata';
    END IF;
    
    -- Ricerca 1-10: Ingegneria e Inventiva
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Ingegneria Arcana', 'Permette la costruzione di dispositivi magici.', NULL, race_id),
    ('Meccanismi Complessi', 'Sblocca nuove tecnologie meccaniche.', NULL, race_id),
    ('Alambicchi Magici', 'Migliora la produzione di pozioni.', NULL, race_id),
    ('Laboratori Avanzati', 'Aumenta la velocità di ricerca.', NULL, race_id),
    ('Automatismi', 'Permette la creazione di automi.', NULL, race_id),
    ('Miniaturizzazione', 'Riduce le dimensioni delle invenzioni.', NULL, race_id),
    ('Esperimenti Sicuri', 'Riduce i rischi di esplosioni.', NULL, race_id),
    ('Cristalli Energetici', 'Aumenta la produzione di energia.', NULL, race_id),
    ('Prototipi Innovativi', 'Sblocca nuove unità sperimentali.', NULL, race_id),
    ('Raffinazione Magica', 'Migliora la qualità dei materiali magici.', NULL, race_id);
    
    -- Ricerca 11-20: Intelletto e Magia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Calcolo Avanzato', 'Migliora la pianificazione strategica.', NULL, race_id),
    ('Rune di Potenziamento', 'Potenzia le invenzioni con rune.', 'magia', race_id),
    ('Biblioteche Gnomiche', 'Aumenta la conoscenza disponibile.', 'società', race_id),
    ('Esperimenti Alchemici', 'Permette nuove formule di alchimia.', 'magia', race_id),
    ('Analisi Logica', 'Riduce i tempi di ricerca.', 'intelletto', race_id),
    ('Difese Energetiche', 'Aumenta la protezione delle strutture.', 'difesa', race_id),
    ('Proiezioni Olografiche', 'Permette illusioni difensive.', 'magia', race_id),
    ('Tecniche di Riciclo', 'Ottimizza l''uso delle risorse.', 'produzione', race_id),
    ('Invenzioni Portatili', 'Permette la creazione di gadget.', 'ingegneria', race_id),
    ('Esperimenti Mentali', 'Aumenta la resistenza mentale.', 'società', race_id);
    
    -- Ricerca 21-30: Società, Economia e Militare
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Commercio di Invenzioni', 'Permette la vendita di dispositivi.', 'economia', race_id),
    ('Mercati di Cristalli', 'Aumenta il commercio di cristalli magici.', 'economia', race_id),
    ('Accademie Tecnologiche', 'Migliora la formazione degli inventori.', 'società', race_id),
    ('Difesa Mobile', 'Sblocca unità difensive mobili.', 'militare', race_id),
    ('Artiglieria Leggera', 'Permette la costruzione di armi leggere.', 'militare', race_id),
    ('Tecniche di Camuffamento', 'Aumenta la furtività delle strutture.', 'difesa', race_id),
    ('Gestione Magazzini', 'Ottimizza lo stoccaggio delle invenzioni.', 'economia', race_id),
    ('Feste dell''Innovazione', 'Aumenta la felicità della popolazione.', 'società', race_id),
    ('Tecniche di Costruzione Rapida', 'Accelera la costruzione di laboratori.', 'produzione', race_id),
    ('Addestramento Specialisti', 'Migliora le capacità delle unità speciali.', 'militare', race_id);
END$$
DELIMITER ;


DROP PROCEDURE IF EXISTS insert_researches_mezzelfi;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_mezzelfi`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'mezzelfi';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza mezzelfi non trovata';
    END IF;
    
    -- Ricerca 1-10: Adattabilità e Diplomazia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Adattamento Rapido', 'Permette di adattarsi a nuovi ambienti.', NULL, race_id),
    ('Diplomazia Avanzata', 'Migliora le relazioni con altre razze.', 'diplomazia', race_id),
    ('Comunicazione Multiculturale', 'Facilita gli scambi culturali.', 'diplomazia', race_id),
    ('Gestione Conflitti', 'Riduce i danni da guerre.', 'diplomazia', race_id),
    ('Tolleranza Magica', 'Aumenta la resistenza agli incantesimi.', 'magia', race_id),
    ('Versatilità Militare', 'Permette l''uso di più tipi di unità.', 'militare', race_id),
    ('Tecniche di Mediazione', 'Accelera la risoluzione dei conflitti.', 'diplomazia', race_id),
    ('Empatia', 'Aumenta la coesione sociale.', 'società', race_id),
    ('Gestione Risorse Miste', 'Ottimizza l''uso di risorse diverse.', 'economia', race_id),
    ('Alleanze Strategiche', 'Permette alleanze temporanee.', 'diplomazia', race_id);
    
    -- Ricerca 11-20: Magia e Natura
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Magia Ibrida', 'Permette l''uso di magie di più scuole.', 'magia', race_id),
    ('Incantamenti Versatili', 'Potenzia oggetti di vario tipo.', 'magia', race_id),
    ('Armonia Naturale', 'Aumenta la produzione di risorse naturali.', 'natura', race_id),
    ('Evocazione Mista', 'Evoca creature di più tipi.', 'magia', race_id),
    ('Protezione Elementale', 'Riduce i danni da vari elementi.', 'difesa', race_id),
    ('Crescita Accelerata', 'Accelera la crescita delle colture.', 'produzione', race_id),
    ('Rune di Adattamento', 'Aumenta la resistenza delle strutture.', 'magia', race_id),
    ('Alchimia Ibrida', 'Permette la creazione di pozioni speciali.', 'magia', race_id),
    ('Tecniche di Rigenerazione', 'Accelera la guarigione delle unità.', 'magia', race_id),
    ('Gestione Foreste', 'Ottimizza la raccolta di legname.', 'produzione', race_id);
    
    -- Ricerca 21-30: Militare, Società ed Economia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Addestramento Misto', 'Permette l''addestramento incrociato delle truppe.', 'militare', race_id),
    ('Difesa Flessibile', 'Aumenta la capacità difensiva.', 'difesa', race_id),
    ('Commercio Multiraziale', 'Aumenta le opportunità di scambio.', 'economia', race_id),
    ('Gestione Magazzini', 'Ottimizza lo stoccaggio delle risorse.', 'economia', race_id),
    ('Educazione Avanzata', 'Migliora la formazione dei cittadini.', 'società', race_id),
    ('Tecniche di Costruzione', 'Accelera la costruzione di edifici.', 'produzione', race_id),
    ('Feste dell''Unione', 'Aumenta la felicità della popolazione.', 'società', race_id),
    ('Mercati Integrati', 'Permette la vendita di prodotti misti.', 'economia', race_id),
    ('Difesa Magica', 'Aumenta la protezione contro la magia.', 'difesa', race_id),
    ('Addestramento Diplomatico', 'Migliora la leadership delle unità.', 'diplomazia', race_id);
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS insert_researches_umani;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_umani`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'umani';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza umani non trovata';
    END IF;
    -- Ricerca 1-10: Diplomazia e Commercio
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Diplomazia Avanzata', 'Migliora le relazioni diplomatiche.', NULL, race_id),
    ('Commercio Esteso', 'Aumenta le capacità commerciali.', NULL, race_id),
    ('Gestione Risorse', 'Ottimizza la raccolta delle risorse.', NULL, race_id),
    ('Tecniche di Negoziazione', 'Migliora le trattative.', NULL, race_id),
    ('Espansione Coloniale', 'Permette la fondazione di nuove colonie.', NULL, race_id),
    ('Alleanze Strategiche', 'Facilita la creazione di alleanze.', NULL, race_id),
    ('Mercati Internazionali', 'Aumenta le opportunità di scambio.', NULL, race_id),
    ('Gestione Finanziaria', 'Ottimizza le entrate.', NULL, race_id),
    ('Diplomazia Segreta', 'Permette trattative riservate.', NULL, race_id),
    ('Commercio Marittimo', 'Sblocca rotte commerciali via mare.', NULL, race_id);
    -- Ricerca 11-20: Società e Tecnologia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Educazione Avanzata', 'Migliora la formazione dei cittadini.', NULL, race_id),
    ('Tecniche Agricole', 'Aumenta la produzione di cibo.', NULL, race_id),
    ('Architettura Moderna', 'Permette la costruzione di edifici avanzati.', NULL, race_id),
    ('Gestione Urbana', 'Ottimizza la crescita delle città.', NULL, race_id),
    ('Tecnologia Militare', 'Sblocca nuove unità militari.', NULL, race_id),
    ('Medicina', 'Riduce le perdite in battaglia.', NULL, race_id),
    ('Ricerca Scientifica', 'Accelera le scoperte.', NULL, race_id),
    ('Gestione Magazzini', 'Aumenta la capacità di stoccaggio.', NULL, race_id),
    ('Feste Nazionali', 'Aumenta la felicità della popolazione.', NULL, race_id),
    ('Tecniche di Costruzione', 'Accelera la costruzione di edifici.', NULL, race_id);
    -- Ricerca 21-30: Difesa e Militare
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Addestramento Fanteria', 'Migliora le capacità delle truppe.', NULL, race_id),
    ('Difesa Urbana', 'Aumenta la resistenza delle città.', NULL, race_id),
    ('Tecniche di Assedio', 'Permette l''uso di macchine d''assedio.', NULL, race_id),
    ('Strategie Difensive', 'Ottimizza la difesa delle strutture.', NULL, race_id),
    ('Addestramento Cavalleria', 'Sblocca unità di cavalleria.', NULL, race_id),
    ('Tecniche di Spionaggio', 'Permette la raccolta di informazioni.', NULL, race_id),
    ('Gestione Risorse Militari', 'Ottimizza l''uso delle risorse in guerra.', NULL, race_id),
    ('Tecniche di Fortificazione', 'Rafforza le mura cittadine.', NULL, race_id),
    ('Addestramento Arcieri', 'Sblocca unità di arcieri.', NULL, race_id),
    ('Comando Avanzato', 'Migliora la leadership delle truppe.', NULL, race_id);
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS insert_researches_aasimar;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_aasimar`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'aasimar';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza aasimar non trovata';
    END IF;
    -- Ricerca 1-10: Magia Sacra e Luce
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Aura Sacra', 'Aumenta la resistenza magica.', NULL, race_id),
    ('Benedizione Divina', 'Migliora la guarigione delle unità.', NULL, race_id),
    ('Luce Purificatrice', 'Riduce gli effetti negativi della magia oscura.', NULL, race_id),
    ('Protezione Celestiale', 'Aumenta la difesa delle truppe.', NULL, race_id),
    ('Incantesimi di Luce', 'Sblocca magie di luce.', NULL, race_id),
    ('Scudi Divini', 'Aumenta la protezione delle strutture.', NULL, race_id),
    ('Guarigione Rapida', 'Accelera la guarigione delle ferite.', NULL, race_id),
    ('Resistenza Spirituale', 'Aumenta la resistenza mentale.', NULL, race_id),
    ('Evocazione Celestiale', 'Permette di evocare creature celestiali.', NULL, race_id),
    ('Barriere di Luce', 'Blocca gli attacchi magici.', NULL, race_id);
    -- Ricerca 11-20: Società e Economia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Gestione Templi', 'Ottimizza la produzione di mana.', NULL, race_id),
    ('Feste Sacre', 'Aumenta la felicità della popolazione.', NULL, race_id),
    ('Commercio di Reliquie', 'Permette la vendita di oggetti sacri.', NULL, race_id),
    ('Educazione Divina', 'Migliora la formazione dei sacerdoti.', NULL, race_id),
    ('Gestione Magazzini', 'Aumenta la capacità di stoccaggio.', NULL, race_id),
    ('Tecniche di Benedizione', 'Potenzia le unità alleate.', NULL, race_id),
    ('Ricerca Spirituale', 'Accelera le scoperte magiche.', NULL, race_id),
    ('Gestione Risorse Sacre', 'Ottimizza l''uso delle risorse divine.', NULL, race_id),
    ('Architettura Sacra', 'Permette la costruzione di templi avanzati.', NULL, race_id),
    ('Comando Sacro', 'Migliora la leadership delle unità sacre.', NULL, race_id);
    -- Ricerca 21-30: Difesa e Militare
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Addestramento Paladini', 'Sblocca unità di paladini.', NULL, race_id),
    ('Difesa Sacra', 'Aumenta la resistenza delle mura.', NULL, race_id),
    ('Tecniche di Esorcismo', 'Permette di respingere creature oscure.', NULL, race_id),
    ('Strategie Celestiali', 'Ottimizza la difesa delle città.', NULL, race_id),
    ('Addestramento Chierici', 'Sblocca unità di chierici.', NULL, race_id),
    ('Tecniche di Purificazione', 'Riduce la corruzione.', NULL, race_id),
    ('Gestione Risorse Militari', 'Ottimizza l''uso delle risorse in guerra.', NULL, race_id),
    ('Tecniche di Benedizione Militare', 'Potenzia le truppe in battaglia.', NULL, race_id),
    ('Addestramento Arcieri Sacri', 'Sblocca unità di arcieri sacri.', NULL, race_id),
    ('Comando Celestiale', 'Migliora la leadership delle truppe sacre.', NULL, race_id);
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS insert_researches_mezzorchi;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_mezzorchi`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'mezzorchi';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza mezzorchi non trovata';
    END IF;
    -- Ricerca 1-10: Forza e Resistenza
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Addestramento Brutale', 'Aumenta la forza delle unità.', NULL, race_id),
    ('Resistenza Orchesca', 'Aumenta la resistenza fisica.', NULL, race_id),
    ('Tecniche di Sopravvivenza', 'Migliora la sopravvivenza in battaglia.', NULL, race_id),
    ('Gestione Risorse Grezze', 'Ottimizza l''uso delle risorse naturali.', NULL, race_id),
    ('Tecniche di Intimidazione', 'Migliora le trattative aggressive.', NULL, race_id),
    ('Espansione Tribale', 'Permette la fondazione di nuovi insediamenti.', NULL, race_id),
    ('Alleanze Guerriere', 'Facilita la creazione di alleanze militari.', NULL, race_id),
    ('Gestione Magazzini', 'Aumenta la capacità di stoccaggio.', NULL, race_id),
    ('Tecniche di Predazione', 'Permette razzie più efficaci.', NULL, race_id),
    ('Comando Tribale', 'Migliora la leadership delle truppe.', NULL, race_id);
    -- Ricerca 11-20: Società e Economia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Gestione Clan', 'Ottimizza la coesione sociale.', NULL, race_id),
    ('Feste Guerriere', 'Aumenta la felicità della popolazione.', NULL, race_id),
    ('Commercio di Bottino', 'Permette la vendita di bottini di guerra.', NULL, race_id),
    ('Educazione Tribale', 'Migliora la formazione dei giovani.', NULL, race_id),
    ('Tecniche di Addestramento', 'Accelera la crescita delle truppe.', NULL, race_id),
    ('Ricerca di Forza', 'Accelera le scoperte militari.', NULL, race_id),
    ('Gestione Risorse Militari', 'Ottimizza l''uso delle risorse in guerra.', NULL, race_id),
    ('Architettura Grezza', 'Permette la costruzione di fortificazioni semplici.', NULL, race_id),
    ('Comando Guerriero', 'Migliora la leadership delle unità.', NULL, race_id),
    ('Tecniche di Addestramento Avanzato', 'Potenzia le truppe speciali.', NULL, race_id);
    -- Ricerca 21-30: Difesa e Militare
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Addestramento Berserker', 'Sblocca unità berserker.', NULL, race_id),
    ('Difesa Tribale', 'Aumenta la resistenza delle mura.', NULL, race_id),
    ('Tecniche di Assalto', 'Permette l''uso di armi pesanti.', NULL, race_id),
    ('Strategie di Agguato', 'Ottimizza le imboscate.', NULL, race_id),
    ('Addestramento Sciamani', 'Sblocca unità di sciamani.', NULL, race_id),
    ('Tecniche di Predazione Avanzata', 'Permette razzie avanzate.', NULL, race_id),
    ('Gestione Risorse Tribali', 'Ottimizza l''uso delle risorse tribali.', NULL, race_id),
    ('Tecniche di Fortificazione', 'Rafforza le difese degli insediamenti.', NULL, race_id),
    ('Addestramento Arcieri Tribali', 'Sblocca unità di arcieri tribali.', NULL, race_id),
    ('Comando Guerriero Avanzato', 'Migliora la leadership delle truppe speciali.', NULL, race_id);
END$$
DELIMITER ;



DROP PROCEDURE IF EXISTS insert_researches_nani;
DELIMITER $$
CREATE DEFINER=`waynar_user`@`localhost` PROCEDURE `insert_researches_nani`()
BEGIN
    DECLARE race_id INT;
    SELECT id INTO race_id FROM races WHERE code = 'nani';
    IF race_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Razza nani non trovata';
    END IF;
    -- Ricerca 1-10: Artigianato e Miniera
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Maestria Artigiana', 'Aumenta la qualità degli oggetti prodotti.', NULL, race_id),
    ('Scavo Profondo', 'Permette l\'estrazione di minerali rari.', NULL, race_id),
    ('Forgia Runica', 'Sblocca la creazione di armi runiche.', NULL, race_id),
    ('Resistenza Mineraria', 'Riduce i danni subiti durante l\'estrazione.', NULL, race_id),
    ('Tecniche di Fusione', 'Migliora la lavorazione dei metalli.', NULL, race_id),
    ('Miniere Fortificate', 'Aumenta la sicurezza delle miniere.', NULL, race_id),
    ('Carri Minerari', 'Accelera il trasporto dei minerali.', NULL, race_id),
    ('Esplosivi Sicuri', 'Permette l\'uso di esplosivi controllati.', NULL, race_id),
    ('Analisi Geologica', 'Individua nuovi giacimenti.', NULL, race_id),
    ('Gestione Magazzini', 'Ottimizza lo stoccaggio dei materiali.', NULL, race_id);
    -- Ricerca 11-20: Difesa e Società
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Mura di Pietra', 'Rafforza le difese delle città.', NULL, race_id),
    ('Addestramento Guardie', 'Migliora la sicurezza interna.', NULL, race_id),
    ('Feste della Birra', 'Aumenta la felicità della popolazione.', NULL, race_id),
    ('Solidarietà Clanica', 'Rafforza i legami sociali.', NULL, race_id),
    ('Tecniche di Sopravvivenza', 'Aumenta la resistenza in ambienti ostili.', NULL, race_id),
    ('Architettura Sotterranea', 'Permette la costruzione di tunnel avanzati.', NULL, race_id),
    ('Difesa Runica', 'Aumenta la protezione magica.', NULL, race_id),
    ('Addestramento Fanteria', 'Migliora le capacità delle truppe.', NULL, race_id),
    ('Gestione Risorse', 'Ottimizza l\'uso delle risorse.', NULL, race_id),
    ('Forgia Collettiva', 'Accelera la produzione di armi.', NULL, race_id);
    -- Ricerca 21-30: Economia e Magia
    INSERT IGNORE INTO researches (name, description, prerequisites, race_id) VALUES
    ('Commercio Minerario', 'Aumenta le entrate dalla vendita di minerali.', NULL, race_id),
    ('Tecniche di Baratto', 'Migliora gli scambi commerciali.', NULL, race_id),
    ('Alambicchi Magici', 'Permette la produzione di pozioni.', NULL, race_id),
    ('Rune di Potenziamento', 'Potenzia gli oggetti con rune.', NULL, race_id),
    ('Miniere Magiche', 'Permette l\'estrazione di cristalli magici.', NULL, race_id),
    ('Gestione Finanziaria', 'Ottimizza le entrate del clan.', NULL, race_id),
    ('Tecniche di Riciclo', 'Riduce gli sprechi di materiali.', NULL, race_id),
    ('Difesa Magica', 'Aumenta la resistenza contro la magia.', NULL, race_id),
    ('Addestramento Specialisti', 'Migliora le capacità delle unità speciali.', NULL, race_id),
    ('Feste della Forgiatura', 'Aumenta la produttività durante le celebrazioni.', NULL, race_id);
END$$
DELIMITER ;



BEGIN
    -- Dichiarazione per gestione errori
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Errore durante l\'inserimento delle truppe';
    END;

    -- Inizio della transazione
    START TRANSACTION;

    -- Inserimento delle truppe con controllo di duplicati
    INSERT INTO troops (name, race_id, tipo, costo, statistiche, abilita_speciali, requisiti_ricerca, requisiti_edifici)
    SELECT name, race_id, tipo, costo, statistiche, abilita_speciali, requisiti_ricerca, requisiti_edifici
    FROM (
        SELECT
            'Soldato di Fanteria' as name, 1 as race_id, 'fanteria' as tipo,
            '{"legname_incantato": 50, "monete_oro": 100}' as costo,
            '{"attacco": 5, "difesa": 5, "vita": 100}' as statistiche,
            NULL as abilita_speciali, NULL as requisiti_ricerca, NULL as requisiti_edifici
        UNION ALL SELECT
            'Cavaliere', 1, 'cavalleria',
            '{"legname_incantato": 100, "minerale_runico": 50, "monete_oro": 200}',
            '{"attacco": 8, "difesa": 7, "vita": 150}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Arciere', 1, 'arcieri',
            '{"legname_incantato": 75, "monete_oro": 150}',
            '{"attacco": 7, "difesa": 3, "vita": 80}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Mago di Battaglia', 1, 'magico',
            '{"legname_incantato": 100, "cristalli_magici": 75, "monete_oro": 300}',
            '{"attacco": 10, "difesa": 4, "vita": 90}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Cannoniera', 1, 'assedio',
            '{"legname_incantato": 150, "minerale_runico": 100, "monete_oro": 500}',
            '{"attacco": 12, "difesa": 6, "vita": 120}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Cavaliere Luminato', 1, 'cavalleria',
            '{"legname_incantato": 200, "cristalli_magici": 100, "monete_oro": 500}',
            '{"attacco": 9, "difesa": 9, "vita": 180}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Guardia Elfica', 2, 'fanteria',
            '{"legname_incantato": 50, "monete_oro": 100}',
            '{"attacco": 6, "difesa": 4, "vita": 90}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Arciere Elfico', 2, 'arcieri',
            '{"legname_incantato": 75, "monete_oro": 150}',
            '{"attacco": 8, "difesa": 3, "vita": 85}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Druido', 2, 'magico',
            '{"legname_incantato": 100, "cristalli_magici": 50, "monete_oro": 200}',
            '{"attacco": 7, "difesa": 5, "vita": 100}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Guardiano della Foresta', 2, 'fanteria',
            '{"legname_incantato": 150, "minerale_runico": 50, "monete_oro": 300}',
            '{"attacco": 8, "difesa": 7, "vita": 130}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Centauro', 2, 'cavalleria',
            '{"legname_incantato": 150, "minerale_runico": 100, "monete_oro": 400}',
            '{"attacco": 9, "difesa": 6, "vita": 160}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Drago delle Foreste', 2, 'volante',
            '{"legname_incantato": 500, "cristalli_magici": 300, "monete_oro": 1000}',
            '{"attacco": 15, "difesa": 12, "vita": 300}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Guerriero Nano', 3, 'fanteria',
            '{"legname_incantato": 75, "minerale_runico": 100, "monete_oro": 200}',
            '{"attacco": 7, "difesa": 8, "vita": 120}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Fabbro di Battaglia', 3, 'fanteria',
            '{"legname_incantato": 100, "minerale_runico": 150, "monete_oro": 300}',
            '{"attacco": 9, "difesa": 9, "vita": 140}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Arciere Nano', 3, 'arcieri',
            '{"legname_incantato": 75, "minerale_runico": 50, "monete_oro": 150}',
            '{"attacco": 6, "difesa": 5, "vita": 100}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Cavaliere Corazzato', 3, 'cavalleria',
            '{"legname_incantato": 200, "minerale_runico": 100, "monete_oro": 500}',
            '{"attacco": 8, "difesa": 10, "vita": 180}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Golem di Ferro', 3, 'assedio',
            '{"legname_incantato": 600, "minerale_runico": 500, "monete_oro": 2000}',
            '{"attacco": 12, "difesa": 15, "vita": 350}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Vigilante della Montagna', 3, 'fanteria',
            '{"legname_incantato": 150, "minerale_runico": 100, "monete_oro": 400}',
            '{"attacco": 7, "difesa": 11, "vita": 160}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Scout Halfling', 4, 'fanteria',
            '{"legname_incantato": 50, "monete_oro": 100}',
            '{"attacco": 4, "difesa": 3, "vita": 70}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Ladro Halfling', 4, 'fanteria',
            '{"legname_incantato": 100, "monete_oro": 150}',
            '{"attacco": 6, "difesa": 4, "vita": 80}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Arciere Halfling', 4, 'arcieri',
            '{"legname_incantato": 75, "monete_oro": 100}',
            '{"attacco": 7, "difesa": 3, "vita": 75}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Cavaliere Halfling', 4, 'cavalleria',
            '{"legname_incantato": 150, "minerale_runico": 75, "monete_oro": 300}',
            '{"attacco": 8, "difesa": 5, "vita": 110}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Golem di Sabbia', 4, 'magico',
            '{"legname_incantato": 250, "minerale_runico": 200, "monete_oro": 500}',
            '{"attacco": 10, "difesa": 8, "vita": 200}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Spia Elfica', 4, 'fanteria',
            '{"legname_incantato": 100, "cristalli_magici": 75, "monete_oro": 200}',
            '{"attacco": 5, "difesa": 4, "vita": 90}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Fante Meccanico', 5, 'fanteria',
            '{"legname_incantato": 50, "minerale_runico": 75, "monete_oro": 100}',
            '{"attacco": 5, "difesa": 5, "vita": 90}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Bombardiere', 5, 'arcieri',
            '{"legname_incantato": 150, "minerale_runico": 100, "monete_oro": 300}',
            '{"attacco": 9, "difesa": 4, "vita": 100}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Magotecnico', 5, 'magico',
            '{"legname_incantato": 100, "cristalli_magici": 75, "monete_oro": 200}',
            '{"attacco": 8, "difesa": 5, "vita": 95}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Mecha-Cavaliere', 5, 'cavalleria',
            '{"legname_incantato": 250, "minerale_runico": 150, "monete_oro": 500}',
            '{"attacco": 10, "difesa": 8, "vita": 170}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Golem Meccanico', 5, 'assedio',
            '{"legname_incantato": 500, "minerale_runico": 300, "monete_oro": 1000}',
            '{"attacco": 13, "difesa": 11, "vita": 280}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Sparviero Meccanico', 5, 'volante',
            '{"legname_incantato": 300, "minerale_runico": 250, "monete_oro": 600}',
            '{"attacco": 11, "difesa": 7, "vita": 150}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Soldato Mezzelfo', 6, 'fanteria',
            '{"legname_incantato": 75, "monete_oro": 100}',
            '{"attacco": 6, "difesa": 6, "vita": 110}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Cavaliere Mezzelfo', 6, 'cavalleria',
            '{"legname_incantato": 150, "cristalli_magici": 50, "monete_oro": 300}',
            '{"attacco": 8, "difesa": 7, "vita": 140}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Arciere Mezzelfo', 6, 'arcieri',
            '{"legname_incantato": 100, "cristalli_magici": 50, "monete_oro": 200}',
            '{"attacco": 7, "difesa": 4, "vita": 95}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Incantatore Mezzelfo', 6, 'magico',
            '{"legname_incantato": 150, "cristalli_magici": 100, "monete_oro": 300}',
            '{"attacco": 9, "difesa": 6, "vita": 100}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Bestia Mezzelfa', 6, 'magico',
            '{"legname_incantato": 200, "cristalli_magici": 150, "monete_oro": 500}',
            '{"attacco": 11, "difesa": 8, "vita": 190}',
            NULL, NULL, NULL
        UNION ALL SELECT
            'Drago Mezzelfo', 6, 'volante',
            '{"legname_incantato": 500, "cristalli_magici": 300, "monete_oro": 1000}',
            '{"attacco": 14, "difesa": 13, "vita": 320}',
            NULL, NULL, NULL
    ) AS new_troops
    WHERE NOT EXISTS (
        SELECT 1 FROM troops
        WHERE troops.name = new_troops.name
        AND troops.race_id = new_troops.race_id
    );

    -- Commit della transazione se tutto è andato a buon fine
    COMMIT;

END