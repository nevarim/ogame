import Building from '../models/Building.js';
import { buildingsData } from '../data/buildingsData.js';

/**
 * Inizializza gli edifici nel database
 */
export const initializeBuildings = async () => {
  try {
    console.log('Inizializzazione edifici...');
    
    // Verifica se ci sono già edifici nel database
    const existingBuildings = await Building.count();
    
    if (existingBuildings > 0) {
      console.log(`Trovati ${existingBuildings} edifici esistenti nel database`);
      return;
    }
    
    // Inserisci gli edifici di base
    for (const buildingData of buildingsData) {
      try {
        await Building.create(buildingData);
        console.log(`Edificio creato: ${buildingData.name} (${buildingData.type})`);
      } catch (error) {
        console.error(`Errore nella creazione dell'edificio ${buildingData.name}:`, error.message);
      }
    }
    
    const totalBuildings = await Building.count();
    console.log(`Inizializzazione edifici completata. Totale edifici: ${totalBuildings}`);
    
  } catch (error) {
    console.error('Errore durante l\'inizializzazione degli edifici:', error);
    throw error;
  }
};

/**
 * Aggiorna gli edifici esistenti con nuovi dati
 */
export const updateBuildings = async () => {
  try {
    console.log('Aggiornamento edifici...');
    
    for (const buildingData of buildingsData) {
      const existingBuilding = await Building.findOne({
        where: {
          name: buildingData.name,
          race_id: buildingData.race_id
        }
      });
      
      if (existingBuilding) {
        await existingBuilding.update(buildingData);
        console.log(`Edificio aggiornato: ${buildingData.name}`);
      } else {
        await Building.create(buildingData);
        console.log(`Nuovo edificio creato: ${buildingData.name}`);
      }
    }
    
    console.log('Aggiornamento edifici completato');
    
  } catch (error) {
    console.error('Errore durante l\'aggiornamento degli edifici:', error);
    throw error;
  }
};

/**
 * Rimuove tutti gli edifici dal database (per testing)
 */
export const clearBuildings = async () => {
  try {
    console.log('Rimozione di tutti gli edifici...');
    
    const deletedCount = await Building.destroy({
      where: {},
      truncate: true
    });
    
    console.log(`Rimossi ${deletedCount} edifici dal database`);
    
  } catch (error) {
    console.error('Errore durante la rimozione degli edifici:', error);
    throw error;
  }
};

export default {
  initializeBuildings,
  updateBuildings,
  clearBuildings
};