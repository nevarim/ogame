-- =============================================================================
-- MIGRAZIONE: RIMOZIONE SISTEMA GALATTICO
-- =============================================================================
-- Questa migrazione rimuove le tabelle del sistema galattico
-- per sostituirle con un sistema fantasy di territori

USE waynar;

-- Rimuovi le tabelle in ordine per rispettare le foreign key
DROP TABLE IF EXISTS explorations;
DROP TABLE IF EXISTS moons;
DROP TABLE IF EXISTS planets;
DROP TABLE IF EXISTS solar_systems;
DROP TABLE IF EXISTS galaxies;

SELECT 'Tabelle galattiche rimosse con successo!' as message;