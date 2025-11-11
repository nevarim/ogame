import { sequelize } from './src/server/config/database.js';
import City from './src/server/models/City.js';

console.log('Iniziando test migrazione...');

try {
  await sequelize.authenticate();
  console.log('Connessione al database riuscita');
  
  // Sincronizza il modello City
  await City.sync({ force: false });
  console.log('Tabella player_cities creata/verificata');
  
  // Verifica se ci sono giocatori
  const [players] = await sequelize.query('SELECT id, username FROM players LIMIT 5');
  console.log('Giocatori trovati:', players.length);
  
  // Verifica se ci sono già città
  const cities = await City.findAll({ limit: 5 });
  console.log('Città esistenti:', cities.length);
  
  console.log('Test completato con successo');
  
} catch (error) {
  console.error('Errore durante il test:', error);
} finally {
  await sequelize.close();
  process.exit(0);
}