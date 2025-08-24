USE waynar;

-- Script principale per l'inserimento delle bestie magiche.
-- Esegue in sequenza tutte le procedure di inserimento specifiche per razza.

CALL insert_magical_beasts_Aasimar();
CALL insert_magical_beasts_Dhampir();
CALL insert_magical_beasts_Dwarves();
CALL insert_magical_beasts_Elves();
CALL insert_magical_beasts_Fetching();
CALL insert_magical_beasts_Gnomes();
CALL insert_magical_beasts_Half_Elves();
CALL insert_magical_beasts_Half_Orc();
CALL insert_magical_beasts_Hobgoblin();
CALL insert_magical_beasts_Humans();
CALL insert_magical_beasts_Ifrit();
CALL insert_magical_beasts_Kitsune();
CALL insert_magical_beasts_Oread();
CALL insert_magical_beasts_Ratlfolk();
CALL insert_magical_beasts_Sylph();
CALL insert_magical_beasts_Tengu();
CALL insert_magical_beasts_Tiefling();
CALL insert_magical_beasts_Undines();

-- Aggiungere qui eventuali altre chiamate a procedure per nuove razze seguendo lo stesso pattern.