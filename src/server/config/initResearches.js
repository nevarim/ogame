import Research from '../models/Research.js';
import ResearchCost from '../models/ResearchCost.js';
import Race from '../models/Race.js';
import Resource from '../models/Resource.js';
import researchData from './researchData.js';

/**
 * Inizializza le ricerche nel database con prerequisiti e costi
 */
export async function initializeResearches() {
  try {
    console.log('Inizializzazione ricerche...');
    
    // Verifica se le ricerche sono già state inizializzate
    const existingResearches = await Research.count();
    if (existingResearches > 0) {
      console.log('Ricerche già inizializzate');
      return;
    }
    
    // Ottieni tutte le razze
    const races = await Race.findAll();
    const resources = await Resource.findAll();
    
    // Mappa delle risorse per nome
    const resourceMap = {};
    resources.forEach(resource => {
      resourceMap[resource.code] = resource;
    });
    
    for (const race of races) {
      const raceCode = race.code;
      const raceResearchData = researchData[raceCode];
      
      if (!raceResearchData) {
        console.log(`Dati ricerca non trovati per la razza: ${raceCode}`);
        continue;
      }
      
      console.log(`Inizializzazione ricerche per ${raceCode}...`);
      
      // Crea ricerche per ogni categoria
      for (const [category, researches] of Object.entries(raceResearchData)) {
        for (let i = 0; i < researches.length; i++) {
          const researchInfo = researches[i];
          
          // Genera prerequisiti basati sulla posizione nella categoria
          const prerequisites = generatePrerequisites(category, i, researches, raceResearchData);
          
          // Crea la ricerca
          const research = await Research.create({
            name: researchInfo.name,
            description: researchInfo.description,
            prerequisites: prerequisites,
            race_id: race.id
          });
          
          // Crea i costi per la ricerca
          await createResearchCosts(research.id, category, i, resourceMap);
          
          console.log(`Creata ricerca: ${researchInfo.name}`);
        }
      }
    }
    
    console.log('Ricerche inizializzate con successo');
  } catch (error) {
    console.error('Errore nell\'inizializzazione delle ricerche:', error);
    throw error;
  }
}

/**
 * Genera prerequisiti per una ricerca
 * @param {string} category - Categoria della ricerca
 * @param {number} index - Indice della ricerca nella categoria
 * @param {Array} categoryResearches - Ricerche della categoria
 * @param {Object} allRaceResearches - Tutte le ricerche della razza
 * @returns {Object} Prerequisiti
 */
function generatePrerequisites(category, index, categoryResearches, allRaceResearches) {
  const prerequisites = {
    researches: [],
    buildings: []
  };
  
  // Le ricerche dipendono dalla precedente nella stessa categoria (se esiste)
  if (index > 0) {
    prerequisites.researches.push({
      name: categoryResearches[index - 1].name,
      level: 1
    });
  }
  
  // Aggiungi prerequisiti speciali per alcune categorie
  switch (category) {
    case 'militare':
      // Le ricerche militari richiedono ricerche economiche di base
      if (index >= 1 && allRaceResearches.economia && allRaceResearches.economia.length > 0) {
        prerequisites.researches.push({
          name: allRaceResearches.economia[0].name,
          level: 1
        });
      }
      break;
      
    case 'magia':
      // Le ricerche magiche richiedono ricerche militari di base
      if (index >= 1 && allRaceResearches.militare && allRaceResearches.militare.length > 0) {
        prerequisites.researches.push({
          name: allRaceResearches.militare[0].name,
          level: 1
        });
      }
      break;
      
    case 'specializzazione':
      // Le specializzazioni richiedono ricerche avanzate
      if (allRaceResearches.economia && allRaceResearches.economia.length > 1) {
        prerequisites.researches.push({
          name: allRaceResearches.economia[1].name,
          level: 1
        });
      }
      if (allRaceResearches.militare && allRaceResearches.militare.length > 1) {
        prerequisites.researches.push({
          name: allRaceResearches.militare[1].name,
          level: 1
        });
      }
      break;
  }
  
  // Aggiungi prerequisiti di edifici per ricerche avanzate
  if (index >= 2) {
    switch (category) {
      case 'magia':
        prerequisites.buildings.push({
          name: 'Torre del Mago',
          level: 1
        });
        break;
      case 'militare':
        prerequisites.buildings.push({
          name: 'Caserma',
          level: 2
        });
        break;
    }
  }
  
  return prerequisites;
}

/**
 * Crea i costi per una ricerca
 * @param {number} researchId - ID della ricerca
 * @param {string} category - Categoria della ricerca
 * @param {number} index - Indice della ricerca
 * @param {Object} resourceMap - Mappa delle risorse
 */
async function createResearchCosts(researchId, category, index, resourceMap) {
  const costs = [];
  const multiplier = Math.pow(1.5, index);
  
  // Costi base per categoria
  const baseCosts = {
    economia: {
      oro: 100,
      legno: 50
    },
    militare: {
      oro: 150,
      ferro: 75
    },
    magia: {
      oro: 200,
      cristalli_magici: 25
    },
    difesa: {
      oro: 120,
      pietra: 60
    },
    specializzazione: {
      oro: 300,
      cristalli_magici: 50,
      conoscenza_arcana: 25
    }
  };
  
  const categoryBaseCosts = baseCosts[category] || baseCosts.economia;
  
  for (const [resourceCode, baseCost] of Object.entries(categoryBaseCosts)) {
    const resource = resourceMap[resourceCode];
    if (resource) {
      costs.push({
        research_id: researchId,
        resource_id: resource.id,
        base_cost: Math.floor(baseCost * multiplier),
        level_multiplier: 2.0
      });
    }
  }
  
  // Crea i record dei costi
  if (costs.length > 0) {
    await ResearchCost.bulkCreate(costs);
  }
}

export default initializeResearches;