# Script SQL per OGame

## Panoramica
Questa cartella contiene tutti gli script SQL necessari per l'inizializzazione e la gestione del database del gioco. Gli script devono essere eseguiti manualmente dall'amministratore del sistema.

## Struttura degli Script

### Script di Inizializzazione
1. `01_init_database.sql` - Creazione del database e delle tabelle base
2. `02_races.sql` - Inizializzazione delle razze giocabili
3. `03_buildings.sql` - Definizione degli edifici costruibili
4. `04_troops.sql` - Configurazione delle unità militari
5. `05_researches.sql` - Tecnologie e ricerche disponibili
6. `06_resources.sql` - Configurazione delle risorse di gioco

### Script di Gestione
- `migrations/` - Cartella contenente gli script per gli aggiornamenti del database

## Istruzioni per l'Amministratore

### Prima Installazione
1. Assicurarsi di avere accesso al server MySQL
2. Eseguire gli script in ordine numerico
3. Verificare che non ci siano errori durante l'esecuzione

### Aggiornamenti
1. Gli script di migrazione sono numerati e devono essere eseguiti in sequenza
2. Controllare sempre il changelog prima di eseguire una migrazione
3. Eseguire un backup del database prima di ogni aggiornamento

### Note Importanti
- Non modificare gli script esistenti dopo l'esecuzione
- Mantenere un registro delle migrazioni eseguite
- Testare gli script in un ambiente di sviluppo prima dell'esecuzione in produzione