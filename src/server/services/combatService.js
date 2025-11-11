import Combat from '../models/Combat.js';
import Player from '../models/Player.js';
import PlayerTroop from '../models/PlayerTroop.js';
import PlayerResource from '../models/PlayerResource.js';
import Troop from '../models/Troop.js';
import TroopTrainingCost from '../models/TroopTrainingCost.js';
import Resource from '../models/Resource.js';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';

class CombatService {
  /**
   * Inizia un combattimento tra due giocatori
   */
  static async initiateCombat(attackerId, defenderId, attackerTroops) {
    const transaction = await sequelize.transaction();
    
    try {
      // Verifica che l'attaccante abbia le truppe richieste
      const hasRequiredTroops = await this.verifyTroopAvailability(attackerId, attackerTroops, transaction);
      if (!hasRequiredTroops.success) {
        await transaction.rollback();
        return hasRequiredTroops;
      }

      // Ottieni le truppe del difensore
      const defenderTroops = await this.getPlayerTroops(defenderId, transaction);
      
      // Crea il record di combattimento
      const combat = await Combat.create({
        attacker_id: attackerId,
        defender_id: defenderId,
        attacker_troops: attackerTroops,
        defender_troops: defenderTroops,
        status: 'pending',
        started_at: new Date()
      }, { transaction });

      // Rimuovi le truppe dell'attaccante (sono in battaglia)
      await this.removeTroopsFromPlayer(attackerId, attackerTroops, transaction);

      await transaction.commit();
      
      return {
        success: true,
        data: {
          combatId: combat.id,
          message: 'Combattimento iniziato'
        }
      };
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nell\'iniziare il combattimento:', error);
      return {
        success: false,
        error: 'Errore nell\'iniziare il combattimento'
      };
    }
  }

  /**
   * Esegue il calcolo del combattimento
   */
  static async executeCombat(combatId) {
    const transaction = await sequelize.transaction();
    
    try {
      const combat = await Combat.findByPk(combatId, { transaction });
      if (!combat || combat.status !== 'pending') {
        await transaction.rollback();
        return {
          success: false,
          error: 'Combattimento non trovato o già completato'
        };
      }

      // Aggiorna stato a in_progress
      await combat.update({ status: 'in_progress' }, { transaction });

      // Calcola il risultato della battaglia
      const battleResult = await this.calculateBattleResult(
        combat.attacker_troops,
        combat.defender_troops
      );

      // Calcola il bottino
      const loot = await this.calculateLoot(
        combat.defender_id,
        battleResult.winner,
        battleResult.attackerSurvivors
      );

      // Aggiorna il combattimento con i risultati
      await combat.update({
        battle_result: battleResult,
        winner: battleResult.winner,
        loot: loot,
        status: 'completed',
        completed_at: new Date()
      }, { transaction });

      // Restituisci le truppe sopravvissute all'attaccante
      if (battleResult.attackerSurvivors && Object.keys(battleResult.attackerSurvivors).length > 0) {
        await this.returnTroopsToPlayer(combat.attacker_id, battleResult.attackerSurvivors, transaction);
      }

      // Aggiorna le truppe del difensore
      if (battleResult.defenderSurvivors && Object.keys(battleResult.defenderSurvivors).length > 0) {
        await this.updateDefenderTroops(combat.defender_id, battleResult.defenderSurvivors, transaction);
      }

      // Trasferisci il bottino all'attaccante se ha vinto
      if (battleResult.winner === 'attacker' && loot && Object.keys(loot).length > 0) {
        await this.transferLoot(combat.attacker_id, combat.defender_id, loot, transaction);
      }

      await transaction.commit();
      
      return {
        success: true,
        data: {
          combat,
          battleResult,
          loot
        }
      };
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nell\'eseguire il combattimento:', error);
      return {
        success: false,
        error: 'Errore nell\'eseguire il combattimento'
      };
    }
  }

  /**
   * Calcola il risultato della battaglia
   */
  static async calculateBattleResult(attackerTroops, defenderTroops) {
    // Ottieni le statistiche delle truppe
    const attackerStats = await this.getTroopStats(attackerTroops);
    const defenderStats = await this.getTroopStats(defenderTroops);

    // Calcola potenza totale
    const attackerPower = this.calculateTotalPower(attackerStats, 'attack');
    const defenderPower = this.calculateTotalPower(defenderStats, 'defense');

    // Determina il vincitore
    let winner;
    if (attackerPower > defenderPower * 1.1) {
      winner = 'attacker';
    } else if (defenderPower > attackerPower * 1.1) {
      winner = 'defender';
    } else {
      winner = 'draw';
    }

    // Calcola le perdite
    const attackerLosses = this.calculateLosses(attackerTroops, attackerStats, defenderPower, winner === 'attacker');
    const defenderLosses = this.calculateLosses(defenderTroops, defenderStats, attackerPower, winner === 'defender');

    // Calcola i sopravvissuti
    const attackerSurvivors = this.calculateSurvivors(attackerTroops, attackerLosses);
    const defenderSurvivors = this.calculateSurvivors(defenderTroops, defenderLosses);

    return {
      winner,
      attackerPower,
      defenderPower,
      attackerLosses,
      defenderLosses,
      attackerSurvivors,
      defenderSurvivors
    };
  }

  /**
   * Ottiene le statistiche delle truppe
   */
  static async getTroopStats(troops) {
    const troopIds = Object.keys(troops);
    const troopData = await Troop.findAll({
      where: {
        id: {
          [Op.in]: troopIds
        }
      },
      include: [{
        model: TroopTrainingCost,
        as: 'trainingCosts',
        include: [{
          model: Resource,
          as: 'resource'
        }]
      }]
    });

    const stats = {};
    troopData.forEach(troop => {
      const troopStats = JSON.parse(troop.statistiche || '{}');
      stats[troop.id] = {
        name: troop.name,
        attack: troopStats.attacco || 0,
        defense: troopStats.difesa || 0,
        health: troopStats.vita || 100,
        quantity: troops[troop.id]
      };
    });

    return stats;
  }

  /**
   * Calcola la potenza totale
   */
  static calculateTotalPower(troopStats, type) {
    let totalPower = 0;
    
    Object.values(troopStats).forEach(troop => {
      const statValue = type === 'attack' ? troop.attack : troop.defense;
      totalPower += statValue * troop.quantity;
    });

    return totalPower;
  }

  /**
   * Calcola le perdite
   */
  static calculateLosses(troops, troopStats, enemyPower, isWinner) {
    const losses = {};
    const baseLossRate = isWinner ? 0.2 : 0.6; // I vincitori perdono meno truppe
    
    Object.keys(troops).forEach(troopId => {
      const troop = troopStats[troopId];
      if (!troop) return;
      
      const troopPower = troop.defense + troop.attack;
      const lossRate = Math.min(baseLossRate + (enemyPower / (troopPower * troop.quantity * 100)), 0.9);
      const lossCount = Math.floor(troop.quantity * lossRate);
      
      if (lossCount > 0) {
        losses[troopId] = lossCount;
      }
    });

    return losses;
  }

  /**
   * Calcola i sopravvissuti
   */
  static calculateSurvivors(originalTroops, losses) {
    const survivors = {};
    
    Object.keys(originalTroops).forEach(troopId => {
      const original = originalTroops[troopId];
      const lost = losses[troopId] || 0;
      const surviving = original - lost;
      
      if (surviving > 0) {
        survivors[troopId] = surviving;
      }
    });

    return survivors;
  }

  /**
   * Calcola il bottino
   */
  static async calculateLoot(defenderId, winner, attackerSurvivors) {
    if (winner !== 'attacker' || !attackerSurvivors || Object.keys(attackerSurvivors).length === 0) {
      return {};
    }

    // Ottieni le risorse del difensore
    const defenderResources = await PlayerResource.findAll({
      where: { player_id: defenderId },
      include: [{
        model: Resource,
        as: 'resource'
      }]
    });

    // Calcola la capacità di carico totale dei sopravvissuti
    const totalCargoCapacity = await this.calculateCargoCapacity(attackerSurvivors);
    
    const loot = {};
    let totalLootValue = 0;
    
    // Saccheggia fino al 30% delle risorse del difensore o fino alla capacità di carico
    for (const playerResource of defenderResources) {
      const maxLoot = Math.floor(playerResource.quantity * 0.3);
      const actualLoot = Math.min(maxLoot, totalCargoCapacity - totalLootValue);
      
      if (actualLoot > 0) {
        loot[playerResource.resource.name] = actualLoot;
        totalLootValue += actualLoot;
        
        if (totalLootValue >= totalCargoCapacity) break;
      }
    }

    return loot;
  }

  /**
   * Calcola la capacità di carico totale
   */
  static async calculateCargoCapacity(troops) {
    const troopIds = Object.keys(troops);
    const troopData = await Troop.findAll({
      where: {
        id: {
          [Op.in]: troopIds
        }
      }
    });

    let totalCapacity = 0;
    troopData.forEach(troop => {
      const troopStats = JSON.parse(troop.statistiche || '{}');
      const cargoCapacity = troopStats.carico || 0;
      totalCapacity += cargoCapacity * troops[troop.id];
    });

    return totalCapacity;
  }

  /**
   * Verifica la disponibilità delle truppe
   */
  static async verifyTroopAvailability(playerId, requiredTroops, transaction) {
    for (const [troopId, quantity] of Object.entries(requiredTroops)) {
      const playerTroop = await PlayerTroop.findOne({
        where: {
          player_id: playerId,
          troop_id: troopId
        },
        transaction
      });

      if (!playerTroop || playerTroop.quantity < quantity) {
        return {
          success: false,
          error: `Truppe insufficienti per il tipo ${troopId}`
        };
      }
    }

    return { success: true };
  }

  /**
   * Ottiene le truppe di un giocatore
   */
  static async getPlayerTroops(playerId, transaction) {
    const playerTroops = await PlayerTroop.findAll({
      where: {
        player_id: playerId,
        quantity: {
          [Op.gt]: 0
        }
      },
      transaction
    });

    const troops = {};
    playerTroops.forEach(pt => {
      troops[pt.troop_id] = pt.quantity;
    });

    return troops;
  }

  /**
   * Rimuove truppe dal giocatore
   */
  static async removeTroopsFromPlayer(playerId, troops, transaction) {
    for (const [troopId, quantity] of Object.entries(troops)) {
      await PlayerTroop.decrement('quantity', {
        by: quantity,
        where: {
          player_id: playerId,
          troop_id: troopId
        },
        transaction
      });
    }
  }

  /**
   * Restituisce truppe al giocatore
   */
  static async returnTroopsToPlayer(playerId, troops, transaction) {
    for (const [troopId, quantity] of Object.entries(troops)) {
      await PlayerTroop.increment('quantity', {
        by: quantity,
        where: {
          player_id: playerId,
          troop_id: troopId
        },
        transaction
      });
    }
  }

  /**
   * Aggiorna le truppe del difensore
   */
  static async updateDefenderTroops(playerId, survivors, transaction) {
    // Prima azzera tutte le truppe
    await PlayerTroop.update(
      { quantity: 0 },
      {
        where: { player_id: playerId },
        transaction
      }
    );

    // Poi imposta i sopravvissuti
    for (const [troopId, quantity] of Object.entries(survivors)) {
      await PlayerTroop.update(
        { quantity },
        {
          where: {
            player_id: playerId,
            troop_id: troopId
          },
          transaction
        }
      );
    }
  }

  /**
   * Trasferisce il bottino
   */
  static async transferLoot(attackerId, defenderId, loot, transaction) {
    for (const [resourceName, amount] of Object.entries(loot)) {
      // Trova l'ID della risorsa
      const resource = await Resource.findOne({
        where: { name: resourceName },
        transaction
      });

      if (resource) {
        // Rimuovi dal difensore
        await PlayerResource.decrement('quantity', {
          by: amount,
          where: {
            player_id: defenderId,
            resource_id: resource.id
          },
          transaction
        });

        // Aggiungi all'attaccante
        await PlayerResource.increment('quantity', {
          by: amount,
          where: {
            player_id: attackerId,
            resource_id: resource.id
          },
          transaction
        });
      }
    }
  }

  /**
   * Ottiene la cronologia dei combattimenti di un giocatore
   */
  static async getCombatHistory(playerId, limit = 20) {
    try {
      const combats = await Combat.findAll({
        where: {
          [Op.or]: [
            { attacker_id: playerId },
            { defender_id: playerId }
          ]
        },
        include: [
          {
            model: Player,
            as: 'attacker',
            attributes: ['id', 'username']
          },
          {
            model: Player,
            as: 'defender',
            attributes: ['id', 'username']
          }
        ],
        order: [['createdAt', 'DESC']],
        limit
      });

      return {
        success: true,
        data: combats
      };
    } catch (error) {
      console.error('Errore nel recupero della cronologia combattimenti:', error);
      return {
        success: false,
        error: 'Errore nel recupero della cronologia'
      };
    }
  }
}

export default CombatService;