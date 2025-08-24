const Resource = require('../models/Resource');
const PlayerResource = require('../models/PlayerResource');

class ResourceService {
  static async initializePlayerResources() {
    try {
      // Ottieni tutte le risorse disponibili
      const allResources = await Resource.findAll();
      // Ottieni tutte le risorse dei giocatori (modifica necessaria se serve filtrare per giocatore in altro modo)
      const playerResources = await PlayerResource.findAll();
      // Crea un set di ID delle risorse che il giocatore già possiede
      const existingResourceIds = new Set(playerResources.map(pr => pr.resource_id));
      // Valori iniziali per le risorse
      const initialValues = {
        quantita: 100,
        produzione_oraria: 10,
        capacita_massima: 1000,
        bonus_produzione: 0,
        ultimo_aggiornamento: new Date()
      };
      // Crea le risorse mancanti per il giocatore (modifica necessaria se serve associare risorse a un giocatore)
      for (const resource of allResources) {
        if (!existingResourceIds.has(resource.id)) {
          await PlayerResource.create({
            resource_id: resource.id,
            ...initialValues
          });
        }
      }
      return true;
    } catch (error) {
      console.error('Errore durante l\'inizializzazione delle risorse del giocatore:', error);
      return false;
    }
  }
}

module.exports = ResourceService;