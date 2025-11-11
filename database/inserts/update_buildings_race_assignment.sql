-- Script per assegnare gli edifici esistenti alle razze corrette
-- Distribuisce i 24 edifici tra le prime 4 razze (6 edifici per razza)

-- Assegna edifici alla razza Umani (race_id = 1)
UPDATE buildings SET race_id = 1 WHERE id IN (1, 2, 3, 4, 5, 6);

-- Assegna edifici alla razza Elfi (race_id = 2)
UPDATE buildings SET race_id = 2 WHERE id IN (7, 8, 9, 10, 11, 12);

-- Assegna edifici alla razza Nani (race_id = 3)
UPDATE buildings SET race_id = 3 WHERE id IN (13, 14, 15, 16, 17, 18);

-- Assegna edifici alla razza Halfling (race_id = 4)
UPDATE buildings SET race_id = 4 WHERE id IN (19, 20, 21, 22, 23, 24);

-- Verifica il risultato
SELECT 
    race_id, 
    COUNT(*) as building_count,
    (SELECT name FROM races WHERE id = race_id) as race_name
FROM buildings 
GROUP BY race_id 
ORDER BY race_id;