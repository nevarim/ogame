import CombatService from '../services/combatService.js';
import Combat from '../models/Combat.js';
import Player from '../models/Player.js';
import { verifyToken } from '../config/auth.js';

/**
 * Inizia un combattimento
 * @route POST /api/combat/attack
 */
export const attackPlayer = async (req, res) => {
  try {
    const attackerId = req.user.id;
    const { defenderId, troops } = req.body;

    // Validazione input
    if (!defenderId || !troops || Object.keys(troops).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Dati di attacco non validi'
      });
    }

    // Verifica che il difensore esista
    const defender = await Player.findByPk(defenderId);
    if (!defender) {
      return res.status(404).json({
        success: false,
        error: 'Giocatore difensore non trovato'
      });
    }

    // Non permettere attacchi a se stessi
    if (attackerId === defenderId) {
      return res.status(400).json({
        success: false,
        error: 'Non puoi attaccare te stesso'
      });
    }

    // Inizia il combattimento
    const result = await CombatService.initiateCombat(attackerId, defenderId, troops);
    
    if (!result.success) {
      return res.status(400).json(result);
    }

    // Esegui immediatamente il combattimento
    const battleResult = await CombatService.executeCombat(result.data.combatId);
    
    if (!battleResult.success) {
      return res.status(500).json(battleResult);
    }

    res.status(201).json({
      success: true,
      data: {
        combatId: result.data.combatId,
        battleResult: battleResult.data.battleResult,
        loot: battleResult.data.loot,
        message: 'Combattimento completato'
      }
    });
  } catch (error) {
    console.error('Errore nell\'attacco:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene i dettagli di un combattimento
 * @route GET /api/combat/:combatId
 */
export const getCombatDetails = async (req, res) => {
  try {
    const { combatId } = req.params;
    const playerId = req.user.id;

    const combat = await Combat.findOne({
      where: {
        id: combatId,
        $or: [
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
      ]
    });

    if (!combat) {
      return res.status(404).json({
        success: false,
        error: 'Combattimento non trovato'
      });
    }

    res.json({
      success: true,
      data: combat
    });
  } catch (error) {
    console.error('Errore nel recupero dettagli combattimento:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene la cronologia dei combattimenti del giocatore
 * @route GET /api/combat/history
 */
export const getCombatHistory = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { limit = 20 } = req.query;

    const result = await CombatService.getCombatHistory(playerId, parseInt(limit));
    
    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('Errore nel recupero cronologia combattimenti:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene la lista dei giocatori attaccabili
 * @route GET /api/combat/targets
 */
export const getAttackTargets = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { limit = 10 } = req.query;

    // Trova giocatori attaccabili (escludendo se stesso)
    const targets = await Player.findAll({
      where: {
        id: {
          $ne: playerId
        },
        status: 'active'
      },
      attributes: ['id', 'username', 'level', 'last_active'],
      limit: parseInt(limit),
      order: [['last_active', 'DESC']]
    });

    res.json({
      success: true,
      data: targets
    });
  } catch (error) {
    console.error('Errore nel recupero obiettivi:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Simula un combattimento senza eseguirlo
 * @route POST /api/combat/simulate
 */
export const simulateCombat = async (req, res) => {
  try {
    const attackerId = req.user.id;
    const { defenderId, troops } = req.body;

    // Validazione input
    if (!defenderId || !troops || Object.keys(troops).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Dati di simulazione non validi'
      });
    }

    // Ottieni le truppe del difensore
    const defenderTroops = await CombatService.getPlayerTroops(defenderId);
    
    // Calcola il risultato della battaglia (solo simulazione)
    const battleResult = await CombatService.calculateBattleResult(troops, defenderTroops);
    
    // Calcola il bottino potenziale
    const potentialLoot = await CombatService.calculateLoot(
      defenderId,
      battleResult.winner,
      battleResult.attackerSurvivors
    );

    res.json({
      success: true,
      data: {
        battleResult,
        potentialLoot,
        message: 'Simulazione completata'
      }
    });
  } catch (error) {
    console.error('Errore nella simulazione:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};