import { sequelize } from '../config/database.js';
import City from '../models/City.js';

// Script per creare il sistema delle città
export const createCitiesSystem = async () => {
  try {
    console.log('Iniziando migrazione sistema città...');
    
    // 1. Creare la tabella player_cities
    await City.sync({ force: false });
    console.log('Tabella player_cities creata');
    
    // 2. Aggiungere colonne city_id alle tabelle esistenti
    const queryInterface = sequelize.getQueryInterface();
    
    // Controlla se le colonne esistono già
    const buildingsTable = await queryInterface.describeTable('player_buildings');
    const troopsTable = await queryInterface.describeTable('player_troops');
    const beastsTable = await queryInterface.describeTable('player_magical_beasts');
    
    // Aggiungi city_id a player_buildings se non esiste
    if (!buildingsTable.city_id) {
      await queryInterface.addColumn('player_buildings', 'city_id', {
        type: sequelize.Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'player_cities',
          key: 'id'
        },
        onDelete: 'CASCADE'
      });
      console.log('Colonna city_id aggiunta a player_buildings');
    }
    
    // Aggiungi city_id a player_troops se non esiste
    if (!troopsTable.city_id) {
      await queryInterface.addColumn('player_troops', 'city_id', {
        type: sequelize.Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'player_cities',
          key: 'id'
        },
        onDelete: 'CASCADE'
      });
      console.log('Colonna city_id aggiunta a player_troops');
    }
    
    // Aggiungi city_id a player_magical_beasts se non esiste
    if (!beastsTable.city_id) {
      await queryInterface.addColumn('player_magical_beasts', 'city_id', {
        type: sequelize.Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'player_cities',
          key: 'id'
        },
        onDelete: 'CASCADE'
      });
      console.log('Colonna city_id aggiunta a player_magical_beasts');
    }
    
    // 3. Creare città capitale per tutti i giocatori esistenti
    const [players] = await sequelize.query(`
      SELECT id, username FROM players 
      WHERE id NOT IN (
        SELECT DISTINCT player_id FROM player_cities WHERE is_capital = true
      )
    `);
    
    for (const player of players) {
      await City.create({
        player_id: player.id,
        name: `${player.username} - Capitale`,
        type: 'città',
        coord_x: player.id * 10, // Coordinate temporanee
        coord_y: player.id * 10,
        is_capital: true
      });
      console.log(`Città capitale creata per ${player.username}`);
    }
    
    // 4. Aggiornare le tabelle esistenti per collegare tutto alla città capitale
    await sequelize.query(`
      UPDATE player_buildings pb
      JOIN player_cities pc ON pb.player_id = pc.player_id AND pc.is_capital = true
      SET pb.city_id = pc.id
      WHERE pb.city_id IS NULL
    `);
    
    await sequelize.query(`
      UPDATE player_troops pt
      JOIN player_cities pc ON pt.player_id = pc.player_id AND pc.is_capital = true
      SET pt.city_id = pc.id
      WHERE pt.city_id IS NULL
    `);
    
    await sequelize.query(`
      UPDATE player_magical_beasts pmb
      JOIN player_cities pc ON pmb.player_id = pc.player_id AND pc.is_capital = true
      SET pmb.city_id = pc.id
      WHERE pmb.city_id IS NULL
    `);
    
    console.log('Dati esistenti collegati alle città capitali');
    
    // 5. Rendere city_id NOT NULL (opzionale, per ora lasciamo nullable)
    // await queryInterface.changeColumn('player_buildings', 'city_id', {
    //   type: sequelize.Sequelize.INTEGER,
    //   allowNull: false
    // });
    
    console.log('Migrazione sistema città completata con successo!');
    
  } catch (error) {
    console.error('Errore durante la migrazione:', error);
    throw error;
  }
};

// Esegui la migrazione se questo file viene eseguito direttamente
if (import.meta.url === `file://${process.argv[1]}`) {
  createCitiesSystem()
    .then(() => {
      console.log('Migrazione completata');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migrazione fallita:', error);
      process.exit(1);
    });
}