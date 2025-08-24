-- Script principale di inizializzazione del database

-- Creazione del database e delle tabelle di base
\i schema.sql

-- Inizializzazione delle risorse di base
\i init_resources.sql

-- Inizializzazione delle razze
\i races_inserts.sql

-- Inizializzazione delle truppe
\i troops_inserts.sql

-- Inizializzazione degli edifici
\i building_inserts.sql

-- Inizializzazione delle creature
\i init_creatures.sql

-- Inizializzazione delle ricerche
\i research_inserts.sql

-- Configurazione della gestione delle risorse
\i resource_management.sql