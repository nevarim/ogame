import PlayerBuilding from '../models/PlayerBuilding.js';
import Building from '../models/Building.js';
import PlayerResource from '../models/PlayerResource.js';
import Resource from '../models/Resource.js';

/**
 * Servizio per gestire i bonus degli edifici sulla produzione delle risorse
 */
class BuildingBonusService {
  /**
   * Calcola i bonus di produzione per un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Object} Bonus di produzione per ogni risorsa
   */
  static async calculateProductionBonuses(playerId) {
    try {
      const playerBuildings = await PlayerBuilding.findAll({
        where: {
          player_id: playerId,
          level: { [PlayerBuilding.sequelize.Sequelize.Op.gt]: 0 }
        },
        include: [{
          model: Building,
          as: 'building',
          attributes: ['name', 'type', 'resource_production']
        }]
      });

      const bonuses = {
        metal: 0,
        crystal: 0,
        deuterium: 0,
        energy: 0
      };

      for (const playerBuilding of playerBuildings) {
        const building = playerBuilding.building;
        const level = playerBuilding.level;
        
        if (building.resource_production) {
          const production = building.resource_production;
          
          // Calcola il bonus basato sul livello dell'edificio
          Object.keys(production).forEach(resource => {
            if (bonuses.hasOwnProperty(resource)) {
              // Formula: produzione_base * livello * moltiplicatore_livello
              const baseProduction = production[resource] || 0;
              const levelMultiplier = Math.pow(1.1, level - 1); // 10% di incremento per livello
              bonuses[resource] += baseProduction * level * levelMultiplier;
            }
          });
        }
      }

      return bonuses;
    } catch (error) {
      console.error('Errore nel calcolo dei bonus di produzione:', error);
      return { metal: 0, crystal: 0, deuterium: 0, energy: 0 };
    }
  }

  /**
   * Calcola i bonus di storage per un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Object} Bonus di storage per ogni risorsa
   */
  static async calculateStorageBonuses(playerId) {
    try {
      const playerBuildings = await PlayerBuilding.findAll({
        where: {
          player_id: playerId,
          level: { [PlayerBuilding.sequelize.Sequelize.Op.gt]: 0 }
        },
        include: [{
          model: Building,
          as: 'building',
          attributes: ['name', 'type', 'resource_storage']
        }]
      });

      const bonuses = {
        metal: 10000, // Storage base
        crystal: 10000,
        deuterium: 10000,
        energy: 0 // L'energia non si accumula
      };

      for (const playerBuilding of playerBuildings) {
        const building = playerBuilding.building;
        const level = playerBuilding.level;
        
        if (building.resource_storage) {
          const storage = building.resource_storage;
          
          // Calcola il bonus di storage basato sul livello
          Object.keys(storage).forEach(resource => {
            if (bonuses.hasOwnProperty(resource) && resource !== 'energy') {
              const baseStorage = storage[resource] || 0;
              const levelMultiplier = Math.pow(1.2, level - 1); // 20% di incremento per livello
              bonuses[resource] += baseStorage * level * levelMultiplier;
            }
          });
        }
      }

      return bonuses;
    } catch (error) {
      console.error('Errore nel calcolo dei bonus di storage:', error);
      return { metal: 10000, crystal: 10000, deuterium: 10000, energy: 0 };
    }
  }

  /**
   * Applica i bonus di produzione alle risorse del giocatore
   * @param {number} playerId - ID del giocatore
   * @param {number} timeElapsed - Tempo trascorso in secondi
   */
  static async applyProductionBonuses(playerId, timeElapsed = 1) {
    try {
      const bonuses = await this.calculateProductionBonuses(playerId);
      const storageLimits = await this.calculateStorageBonuses(playerId);
      
      // Ottieni le risorse attuali del giocatore
      const playerResources = await PlayerResource.findAll({
        where: { player_id: playerId },
        include: [{
          model: Resource,
          attributes: ['name']
        }]
      });

      const updates = [];
      
      for (const playerResource of playerResources) {
        const resourceName = playerResource.Resource.name.toLowerCase();
        
        if (bonuses[resourceName] !== undefined) {
          const productionPerSecond = bonuses[resourceName] / 3600; // Converti da ore a secondi
          const newAmount = playerResource.amount + (productionPerSecond * timeElapsed);
          
          // Applica il limite di storage (tranne per l'energia)
          const finalAmount = resourceName === 'energy' ? 
            Math.max(0, newAmount) : 
            Math.min(newAmount, storageLimits[resourceName] || newAmount);
          
          if (finalAmount !== playerResource.amount) {
            updates.push({
              id: playerResource.id,
              amount: Math.floor(finalAmount)
            });
          }
        }
      }

      // Esegui gli aggiornamenti
      for (const update of updates) {
        await PlayerResource.update(
          { amount: update.amount },
          { where: { id: update.id } }
        );
      }

      return updates.length;
    } catch (error) {
      console.error('Errore nell\'applicazione dei bonus di produzione:', error);
      return 0;
    }
  }

  /**
   * Ottiene un riepilogo completo dei bonus per un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Object} Riepilogo dei bonus
   */
  static async getBonusSummary(playerId) {
    try {
      const [productionBonuses, storageBonuses] = await Promise.all([
        this.calculateProductionBonuses(playerId),
        this.calculateStorageBonuses(playerId)
      ]);

      return {
        production: productionBonuses,
        storage: storageBonuses,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Errore nel recupero del riepilogo bonus:', error);
      return {
        production: { metal: 0, crystal: 0, deuterium: 0, energy: 0 },
        storage: { metal: 10000, crystal: 10000, deuterium: 10000, energy: 0 },
        timestamp: new Date()
      };
    }
  }
}

export default BuildingBonusService;