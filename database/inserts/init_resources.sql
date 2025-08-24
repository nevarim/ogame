-- Script di inizializzazione delle risorse
INSERT IGNORE INTO resources (type, name, description, baseProduction, productionMultiplier, capacity, storageMultiplier, unlockLevel, metadata, imageUrl, createdAt, updatedAt) VALUES
-- Risorse Base (Livello 1)
('legname_incantato', 'Legname Incantato', 'Derivato da alberi magici o secolari. Serve per costruire edifici, strutture difensive e scafi di trasporto volante. Può essere potenziato con magie druidiche per migliorare la resistenza.', 20.0, 1.0, 1000, 1.2, 1, '{"categoria": "base", "bonus_druidi": true}', '/images/resources/legname_incantato.svg', NOW(), NOW()),

('minerale_runico', 'Minerale Runico', 'Metallo estratto da miniere ricche di potere magico (es. mithril, adamantio, ferro runico). Essenziale per armature, corazze, rinforzi e bestie meccaniche o corazzate.', 15.0, 1.0, 1000, 1.2, 1, '{"categoria": "base", "qualita_forgiatura": 1}', '/images/resources/minerale_runico.svg', NOW(), NOW()),

('cristalli_magici', 'Cristalli Magici', 'Fonte pura di energia arcana. Necessari per evocare, alimentare e potenziare le bestie magiche. Servono anche per costruire edifici arcani.', 10.0, 1.0, 800, 1.2, 1, '{"categoria": "base", "purezza": 1}', '/images/resources/cristalli_magici.svg', NOW(), NOW()),

-- Risorse Intermedie (Livello 2)
('monete_oro', 'Monete d\'Oro', 'Valuta universale, rappresenta commercio e tesoro. Serve per addestrare truppe, pagare evocatori e finanziare espansioni.', 12.0, 1.0, 1200, 1.2, 2, '{"categoria": "intermedia", "valore_mercato": 1}', '/images/resources/monete_oro.svg', NOW(), NOW()),

('viveri_esotici', 'Viveri Esotici', 'Cibo magico, carne di bestie, frutti fatati, ecc. Mantengono le bestie magiche attive e le truppe fedeli.', 18.0, 1.0, 900, 1.2, 2, '{"categoria": "intermedia", "nutrizione": 1}', '/images/resources/viveri_esotici.svg', NOW(), NOW()),

('conoscenza_arcana', 'Conoscenza Arcana', 'Libri, pergamene, reliquie, esperienza degli eroi. Risorsa per la ricerca e il progresso tecnologico.', 8.0, 1.0, 600, 1.2, 2, '{"categoria": "intermedia", "saggezza": 1}', '/images/resources/conoscenza_arcana.svg', NOW(), NOW()),

-- Risorse Avanzate (Livello 3)
('influsso_astrale', 'Influsso Astrale', 'Potere divino, influenza cosmica, benedizioni. Risorsa avanzata per evocazioni epiche e tecnologie leggendarie.', 5.0, 1.0, 500, 1.2, 3, '{"categoria": "avanzata", "potere_divino": 1}', '/images/resources/influsso_astrale.svg', NOW(), NOW()),

('essenza_spirituale', 'Essenza Spirituale', 'Anima residuale di creature magiche, spiriti, morti in battaglia. Necessaria per evocare creature potenti.', 4.0, 1.0, 400, 1.2, 3, '{"categoria": "avanzata", "purezza_spirituale": 1}', '/images/resources/essenza_spirituale.svg', NOW(), NOW());