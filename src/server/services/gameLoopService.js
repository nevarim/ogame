import PlayerBuilding from '../models/PlayerBuilding.js';
import Building from '../models/Building.js';
import PlayerResource from '../models/PlayerResource.js';
import Resource from '../models/Resource.js';
import Player from '../models/Player.js';
import ConstructionQueueService from './constructionQueueService.js';
import BuildingBonusService from './buildingBonusService.js';
import TroopTrainingQueueService from './troopTrainingQueueService.js';
import NotificationService from './notificationService.js';
import AchievementService from './achievementService.js';

/**
 * Servizio per gestire il loop di gioco automatico
 * Include completamento costruzioni e produzione risorse
 */
class GameLoopService {
  constructor() {
    this.isRunning = false;
    this.interval = null;
    this.LOOP_INTERVAL = 30000; // 30 secondi
  }

  /**
   * Avvia il loop di gioco
   */
  start() {
    if (this.isRunning) {
      console.log('Game loop già in esecuzione');
      return;
    }

    console.log('Avvio del game loop...');
    this.isRunning = true;
    
    this.interval = setInterval(async () => {
      try {
        await this.processGameTick();
      } catch (error) {
        console.error('Errore nel game loop:', error);
      }
    }, this.LOOP_INTERVAL);
  }

  /**
   * Ferma il loop di gioco
   */
  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isRunning = false;
    console.log('Game loop fermato');
  }

  /**
   * Processa un tick del gioco
   */
  async processGameTick() {
    console.log('Processando tick del gioco...');
    
    // Completa le costruzioni finite
    await this.completeFinishedConstructions();
    
    // Completa gli addestramenti finiti
    await this.completeFinishedTraining();
    
    // Aggiorna la produzione delle risorse
    await this.updateResourceProduction();
    
    console.log('Tick del gioco completato');
  }

  /**
   * Completa le costruzioni finite
   */
  async completeFinishedConstructions() {
    try {
      const completedConstructions = await ConstructionQueueService.processCompletedConstructions();
      
      if (completedConstructions.length > 0) {
        console.log(`${completedConstructions.length} costruzioni completate:`);
        for (const construction of completedConstructions) {
          console.log(`- ${construction.buildingName} livello ${construction.newLevel} per il giocatore ${construction.playerId}`);
          
          // Invia notifica al giocatore
          await NotificationService.notifyBuildingCompleted(
            construction.playerId,
            construction.buildingName,
            construction.newLevel
          );
          
          // Controlla achievements per edifici
          await AchievementService.checkBuildingAchievements(
            construction.playerId,
            construction.buildingType,
            construction.newLevel
          );
        }
      }

      return completedConstructions.length;

    } catch (error) {
      console.error('Errore nel completamento delle costruzioni:', error);
      return 0;
    }
  }

  /**
   * Completa gli addestramenti finiti
   */
  async completeFinishedTraining() {
    try {
      const completedTraining = await TroopTrainingQueueService.processCompletedTraining();
      
      if (completedTraining.length > 0) {
        console.log(`${completedTraining.length} addestramenti completati:`);
        for (const training of completedTraining) {
          console.log(`- ${training.quantity} ${training.troopName} per il giocatore ${training.playerId}`);
          
          // Invia notifica al giocatore
          await NotificationService.notifyTrainingCompleted(
            training.playerId,
            training.troopName,
            training.quantity
          );
          
          // Controlla achievements per flotta
          await AchievementService.checkFleetAchievements(
            training.playerId,
            training.troopType,
            training.quantity
          );
        }
      }

      return completedTraining.length;

    } catch (error) {
      console.error('Errore nel completamento degli addestramenti:', error);
      return 0;
    }
  }

  /**
   * Aggiorna la produzione delle risorse per tutti i giocatori
   */
  async updateResourceProduction() {
    try {
      const players = await Player.findAll({
        attributes: ['id']
      });

      let updatedPlayers = 0;
      const timeElapsed = this.LOOP_INTERVAL / 1000; // Converti millisecondi in secondi

      for (const player of players) {
        const updatedResources = await BuildingBonusService.applyProductionBonuses(
          player.id, 
          timeElapsed
        );
        
        if (updatedResources > 0) {
          updatedPlayers++;
        }
      }

      if (updatedPlayers > 0) {
        console.log(`Aggiornata produzione risorse per ${updatedPlayers} giocatori`);
      }
    } catch (error) {
      console.error('Errore nell\'aggiornamento della produzione:', error);
    }
  }

  /**
   * Aggiorna la produzione delle risorse per un singolo giocatore
   */
  async updatePlayerResourceProduction(playerId) {
    try {
      // Ottieni tutti gli edifici del giocatore che producono risorse
      const playerBuildings = await PlayerBuilding.findAll({
        where: {
          player_id: playerId,
          is_upgrading: false,
          level: {
            [PlayerBuilding.sequelize.Sequelize.Op.gt]: 0
          }
        },
        include: [{
          model: Building,
          as: 'building',
          attributes: ['resource_production', 'resource_storage']
        }]
      });

      // Calcola la produzione totale per ogni tipo di risorsa
      const totalProduction = {};
      const totalStorage = {};

      for (const playerBuilding of playerBuildings) {
        const building = playerBuilding.building;
        const level = playerBuilding.level;

        if (building && building.resource_production) {
          // Calcola la produzione basata sul livello
          for (const [resourceType, baseProduction] of Object.entries(building.resource_production)) {
            if (baseProduction > 0) {
              const production = Math.floor(baseProduction * Math.pow(1.1, level - 1));
              totalProduction[resourceType] = (totalProduction[resourceType] || 0) + production;
            }
          }
        }

        if (building && building.resource_storage) {
          // Calcola lo storage basato sul livello
          for (const [resourceType, baseStorage] of Object.entries(building.resource_storage)) {
            if (baseStorage > 0) {
              const storage = Math.floor(baseStorage * Math.pow(1.2, level - 1));
              totalStorage[resourceType] = (totalStorage[resourceType] || 0) + storage;
            }
          }
        }
      }

      // Applica la produzione alle risorse del giocatore
      const playerResources = await PlayerResource.findAll({
        where: { player_id: playerId },
        include: [{
          model: Resource,
          as: 'resource',
          attributes: ['type']
        }]
      });

      for (const playerResource of playerResources) {
        if (playerResource.resource) {
          const resourceType = playerResource.resource.type.toLowerCase();
          const production = totalProduction[resourceType] || 0;
          const maxStorage = totalStorage[resourceType] || 10000; // Storage di base

          if (production > 0) {
            // Calcola la produzione per questo tick (30 secondi)
            const productionPerTick = Math.floor((production * this.LOOP_INTERVAL) / 3600000); // produzione per ora convertita in tick
            
            // Aggiungi la produzione senza superare lo storage massimo
            const newQuantity = Math.min(
              playerResource.quantita + productionPerTick,
              maxStorage
            );
            
            if (newQuantity > playerResource.quantita) {
              playerResource.quantita = newQuantity;
              await playerResource.save();
              
              console.log(`Produzione ${resourceType}: +${productionPerTick} per giocatore ${playerId} (totale: ${newQuantity}/${maxStorage})`);
            }
          }
        }
        
        // Controlla achievements per risorse dopo l'aggiornamento
        const currentResources = {};
        for (const playerResource of playerResources) {
          currentResources[playerResource.resource.name] = playerResource.quantita;
        }
        
        await AchievementService.checkResourceAchievements(playerId, currentResources);
      }
    } catch (error) {
      console.error(`Errore nell'aggiornamento risorse per giocatore ${playerId}:`, error);
    }
  }

  /**
   * Ottiene statistiche del game loop
   */
  getStats() {
    return {
      isRunning: this.isRunning,
      interval: this.LOOP_INTERVAL,
      uptime: this.isRunning ? Date.now() - this.startTime : 0
    };
  }

  /**
   * Forza un tick manuale del gioco
   */
  async forceTick() {
    console.log('Forzando tick manuale del gioco...');
    await this.processGameTick();
  }
}

// Istanza singleton del servizio
const gameLoopService = new GameLoopService();

export default gameLoopService;
export { GameLoopService };