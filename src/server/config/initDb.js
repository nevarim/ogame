import bcrypt from 'bcryptjs';
import Player from '../models/Player.js';
import Race from '../models/Race.js';
import Resource from '../models/Resource.js';
import PlayerResource from '../models/PlayerResource.js';
import PlayerBuilding from '../models/PlayerBuilding.js';
import initializeResources from './initResources.js';
import { initializeBuildings } from './initBuildings.js';
import { initializeResearches } from './initResearches.js';
import { sequelize } from './database.js';
import MarketService from '../services/marketService.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

// Ottieni __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function initializeDatabase() {
  try {
    // Inizializza le razze dal file SQL
    const racesInsertsSql = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'database', 'inserts', 'races_inserts.sql'), 'utf8');
    const [results] = await sequelize.query("SELECT COUNT(*) as count FROM races");
    if (results[0].count === 0) {
      await sequelize.query(racesInsertsSql);
    }
    console.log('Razze inizializzate con successo dal file SQL');

    // Inizializza le risorse nel database
    await initializeResources();
    console.log('Risorse inizializzate con successo');
    
    // Inizializza le bestie magiche dai file SQL individuali
    const magicalBeastsInsertsDir = path.join(__dirname, '..', '..', '..', 'database', 'inserts', 'magical_beasts');
    let magicalBeastsFiles = [];
    if (fs.existsSync(magicalBeastsInsertsDir)) {
      magicalBeastsFiles = fs.readdirSync(magicalBeastsInsertsDir)
        .filter(file => file.endsWith('.sql') && file !== 'magical_beasts_inserts.sql');

      for (const file of magicalBeastsFiles) {
        const filePath = path.join(magicalBeastsInsertsDir, file);
        const sql = fs.readFileSync(filePath, 'utf8');
        const cleanedSql = sql.replace(/USE waynar;/gi, '');
        if (cleanedSql.trim() !== '') {
          await sequelize.query(cleanedSql);
          console.log(`Bestie magiche da ${file} inizializzate con successo.`);
        }
      }
    }

    // Inizializza le truppe dal file SQL
    const troopsInsertsSql = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'database', 'inserts', 'troops_inserts.sql'), 'utf8');
    await sequelize.query(troopsInsertsSql);
    console.log('Truppe inizializzate con successo dal file SQL');

    // Inizializza gli edifici nel database
    await initializeBuildings();
    console.log('Edifici inizializzati con successo');

    // Inizializza le ricerche nel database
    await initializeResearches();
    console.log('Ricerche inizializzate con successo');
    // Verifica se l'utente admin esiste già
    let adminUser = await Player.findOne({
      where: {
        username: 'nevarim'
      }
    });
    
    console.log('Risultato ricerca admin:', adminUser ? 'Trovato' : 'Non trovato');

    // Se l'admin non esiste, crealo
    if (!adminUser) {
      // Crea l'utente admin
      // Trova la prima razza disponibile nel database
      const defaultRace = await Race.findOne({
        attributes: ['id'],
        order: [['id', 'ASC']]
      });

      if (!defaultRace) {
        throw new Error('Razza predefinita non trovata');
      }

      adminUser = await Player.create({
        username: 'nevarim',
        email: 'nevarim@gmail.com',
        password_hash: bcrypt.hashSync('Passw0rd', 10),
        is_Admin: true,
        race_id: defaultRace.id
      });

      // Inizializza le risorse dell'admin
      const resources = await Resource.findAll();
      // Assicurati che tutte le risorse siano state trovate
      if (resources.length === 0) {
        throw new Error('Nessuna risorsa trovata nel database');
      }

      await Promise.all(
        resources.map(resource =>
          PlayerResource.create({
            player_Id: adminUser.id,
            resource_Id: resource.id,
            quantita: 1000
          })
        )
      );

      // Inizializza gli edifici dell'admin
      const buildings = [
        'segheria_magica',
        'miniera_runica',
        'estrattore_cristalli',
        'torre_magica',
        'accademia_arcana',
        'fucina_mistica'
      ];

      await Promise.all(
        buildings.map(building => 
          PlayerBuilding.create({
            player_Id: adminUser.id,
            buildingType: building,
            level: 1
          })
        )
      );
      console.log('Utente admin creato con successo');
    }
    
    console.log('Database inizializzato con successo');
    
    // Avvia il servizio di pulizia automatica del mercato
    MarketService.startCleanupScheduler();
    
  } catch (error) {
    console.error('Errore durante l\'inizializzazione del database:', error);
  }
}

export default initializeDatabase;