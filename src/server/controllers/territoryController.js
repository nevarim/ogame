import { Region, Territory, Settlement, TerritoryConnection, Expedition, Player, PlayerTroop, Troop, sequelize } from '../models/index.js';
import { Op } from 'sequelize';

// Ottieni tutte le regioni con i loro territori
export const getRegions = async (req, res) => {
  try {
    const regions = await Region.findAll({
      include: [{
        model: Territory,
        as: 'territories',
        include: [{
          model: Settlement,
          as: 'settlements',
          include: [{
            model: Player,
            as: 'player',
            attributes: ['id', 'username']
          }]
        }]
      }],
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: regions
    });
  } catch (error) {
    console.error('Errore nel recupero delle regioni:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Conquista un territorio occupato da un altro giocatore
export const conquerTerritory = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { territoryId } = req.params;
    const { attackingSettlementId, armyComposition } = req.body;
    const attackerId = req.user.id;

    // Verifica che il territorio esista
    const territory = await Territory.findByPk(territoryId, {
      include: [{
        model: Settlement,
        as: 'settlements',
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username']
        }]
      }]
    });

    if (!territory) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Territorio non trovato'
      });
    }

    // Verifica che il territorio sia occupato da un altro giocatore
    const defendingSettlement = territory.settlements.find(s => s.player_id !== attackerId);
    if (!defendingSettlement) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Territorio non occupato da altri giocatori'
      });
    }

    // Verifica che l'insediamento attaccante appartenga al giocatore
    const attackingSettlement = await Settlement.findOne({
      where: {
        id: attackingSettlementId,
        player_id: attackerId
      }
    });

    if (!attackingSettlement) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Insediamento attaccante non trovato'
      });
    }

    // Verifica che il giocatore abbia le truppe richieste
    const playerTroops = await PlayerTroop.findAll({
      where: {
        player_id: attackerId,
        settlement_id: attackingSettlementId
      },
      include: [{
        model: Troop,
        as: 'troop'
      }]
    });

    // Verifica disponibilità truppe
    for (const [troopId, quantity] of Object.entries(armyComposition)) {
      const playerTroop = playerTroops.find(pt => pt.troop_id == troopId);
      if (!playerTroop || playerTroop.quantity < quantity) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Truppe insufficienti per il tipo ${troopId}`
        });
      }
    }

    // Calcola la forza dell'attaccante
    let attackerStrength = 0;
    for (const [troopId, quantity] of Object.entries(armyComposition)) {
      const playerTroop = playerTroops.find(pt => pt.troop_id == troopId);
      attackerStrength += playerTroop.troop.attack_power * quantity;
    }

    // Calcola la forza del difensore (mura + guarnigione)
    const defenderStrength = (defendingSettlement.walls_level * 10) + 
                           (defendingSettlement.garrison_size * 5);

    // Determina l'esito della battaglia
    const attackerWins = attackerStrength > defenderStrength;
    const casualties = Math.floor(Math.random() * 0.3 + 0.1); // 10-40% di perdite

    // Applica le perdite alle truppe dell'attaccante
    for (const [troopId, quantity] of Object.entries(armyComposition)) {
      const losses = Math.floor(quantity * casualties);
      const playerTroop = playerTroops.find(pt => pt.troop_id == troopId);
      await playerTroop.update({
        quantity: playerTroop.quantity - quantity + (quantity - losses)
      }, { transaction });
    }

    let battleResult = {
      attackerWins,
      attackerStrength,
      defenderStrength,
      attackerCasualties: casualties,
      timestamp: new Date()
    };

    if (attackerWins) {
      // L'attaccante vince: conquista il territorio
      await territory.update({
        controlling_player_id: attackerId
      }, { transaction });

      // Trasferisce il controllo dell'insediamento
      await defendingSettlement.update({
        player_id: attackerId,
        garrison_size: Math.floor(defendingSettlement.garrison_size * 0.5), // Riduce la guarnigione
        walls_level: Math.max(0, defendingSettlement.walls_level - 1) // Danneggia le mura
      }, { transaction });

      battleResult.territoryConquered = true;
      battleResult.newController = attackerId;
    } else {
      // Il difensore vince: danneggia le difese ma mantiene il controllo
      await defendingSettlement.update({
        walls_level: Math.max(0, defendingSettlement.walls_level - 1),
        garrison_size: Math.floor(defendingSettlement.garrison_size * 0.8)
      }, { transaction });

      battleResult.territoryConquered = false;
    }

    // Crea record della spedizione
    const expedition = await Expedition.create({
      player_id: attackerId,
      from_settlement_id: attackingSettlementId,
      target_territory_id: territoryId,
      target_settlement_id: defendingSettlement.id,
      expedition_type: 'attack',
      army_composition: armyComposition,
      departure_time: new Date(),
      arrival_time: new Date(),
      status: 'completed',
      battle_result: battleResult
    }, { transaction });

    await transaction.commit();

    res.json({
      success: true,
      message: attackerWins ? 'Territorio conquistato con successo!' : 'Attacco respinto',
      data: {
        expedition,
        battleResult,
        territory: await Territory.findByPk(territoryId, {
          include: [{
            model: Settlement,
            as: 'settlements',
            include: [{
              model: Player,
              as: 'player',
              attributes: ['id', 'username']
            }]
          }]
        })
      }
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Errore nella conquista del territorio:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni i territori conquistabili nelle vicinanze
export const getNearbyConquerableTerritories = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const playerId = req.user.id;

    // Verifica che l'insediamento appartenga al giocatore
    const settlement = await Settlement.findOne({
      where: {
        id: settlementId,
        player_id: playerId
      },
      include: [{
        model: Territory,
        as: 'territory'
      }]
    });

    if (!settlement) {
      return res.status(404).json({
        success: false,
        message: 'Insediamento non trovato'
      });
    }

    // Trova territori connessi che sono occupati da altri giocatori
    const connections = await TerritoryConnection.findAll({
      where: {
        territory_from_id: settlement.territory_id
      },
      include: [{
        model: Territory,
        as: 'toTerritory',
        where: {
          controlling_player_id: {
            [Op.and]: [
              { [Op.ne]: null },
              { [Op.ne]: playerId }
            ]
          }
        },
        include: [{
          model: Settlement,
          as: 'settlements',
          include: [{
            model: Player,
            as: 'player',
            attributes: ['id', 'username']
          }]
        }]
      }]
    });

    const conquerableTerritories = connections.map(conn => ({
      territory: conn.toTerritory,
      travelTime: conn.travel_time,
      connectionType: conn.connection_type
    }));

    res.json({
      success: true,
      data: conquerableTerritories
    });
  } catch (error) {
    console.error('Errore nel recupero dei territori conquistabili:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni la storia delle battaglie di un giocatore
export const getBattleHistory = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;

    const expeditions = await Expedition.findAndCountAll({
      where: {
        [Op.or]: [
          { player_id: playerId },
          {
            target_settlement_id: {
              [Op.in]: sequelize.literal(`(
                SELECT id FROM settlements WHERE player_id = ${playerId}
              )`)
            }
          }
        ],
        expedition_type: 'attack',
        status: 'completed'
      },
      include: [
        {
          model: Settlement,
          as: 'fromSettlement',
          include: [{
            model: Player,
            as: 'player',
            attributes: ['id', 'username']
          }]
        },
        {
          model: Territory,
          as: 'targetTerritory',
          include: [{
            model: Settlement,
            as: 'settlements',
            include: [{
              model: Player,
              as: 'player',
              attributes: ['id', 'username']
            }]
          }]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: {
        battles: expeditions.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(expeditions.count / limit),
          totalBattles: expeditions.count,
          hasNext: offset + expeditions.rows.length < expeditions.count,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Errore nel recupero della storia delle battaglie:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Fortifica un insediamento
export const fortifySettlement = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const { troopType, quantity } = req.body;
    const playerId = req.user.id;

    const settlement = await Settlement.findOne({
      where: {
        id: settlementId,
        player_id: playerId
      }
    });

    if (!settlement) {
      return res.status(404).json({
        success: false,
        message: 'Insediamento non trovato'
      });
    }

    // Verifica che il giocatore abbia le truppe
    const playerTroop = await PlayerTroop.findOne({
      where: {
        player_id: playerId,
        troop_id: troopType,
        settlement_id: settlementId
      }
    });

    if (!playerTroop || playerTroop.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Truppe insufficienti'
      });
    }

    // Trasferisce le truppe alla guarnigione
    await playerTroop.update({
      quantity: playerTroop.quantity - quantity
    });

    await settlement.update({
      garrison_size: settlement.garrison_size + quantity
    });

    res.json({
      success: true,
      message: 'Insediamento fortificato con successo',
      data: {
        settlement: await Settlement.findByPk(settlementId),
        troopsTransferred: quantity
      }
    });
  } catch (error) {
    console.error('Errore nella fortificazione dell\'insediamento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni dettagli di una regione specifica
export const getRegionById = async (req, res) => {
  try {
    const { regionId } = req.params;
    
    const region = await Region.findByPk(regionId, {
      include: [{
        model: Territory,
        as: 'territories',
        include: [
          {
            model: Settlement,
            as: 'settlements',
            include: [{
              model: Player,
              as: 'player',
              attributes: ['id', 'username']
            }]
          },
          {
            model: TerritoryConnection,
            as: 'connectionsFrom',
            include: [{
              model: Territory,
              as: 'toTerritory',
              attributes: ['id', 'name']
            }]
          }
        ]
      }]
    });

    if (!region) {
      return res.status(404).json({
        success: false,
        message: 'Regione non trovata'
      });
    }

    res.json({
      success: true,
      data: region
    });
  } catch (error) {
    console.error('Errore nel recupero della regione:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni tutti i territori disponibili per la colonizzazione
export const getAvailableTerritories = async (req, res) => {
  try {
    const territories = await Territory.findAll({
      where: {
        is_occupied: false
      },
      include: [
        {
          model: Region,
          as: 'region',
          attributes: ['id', 'name', 'biome_type', 'climate', 'danger_level']
        },
        {
          model: TerritoryConnection,
          as: 'connectionsFrom',
          include: [{
            model: Territory,
            as: 'toTerritory',
            attributes: ['id', 'name']
          }]
        }
      ],
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: territories
    });
  } catch (error) {
    console.error('Errore nel recupero dei territori disponibili:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni dettagli di un territorio specifico
export const getTerritoryById = async (req, res) => {
  try {
    const { territoryId } = req.params;
    
    const territory = await Territory.findByPk(territoryId, {
      include: [
        {
          model: Region,
          as: 'region'
        },
        {
          model: Settlement,
          as: 'settlements',
          include: [{
            model: Player,
            as: 'player',
            attributes: ['id', 'username']
          }]
        },
        {
          model: TerritoryConnection,
          as: 'connectionsFrom',
          include: [{
            model: Territory,
            as: 'toTerritory',
            attributes: ['id', 'name']
          }]
        },
        {
          model: TerritoryConnection,
          as: 'connectionsTo',
          include: [{
            model: Territory,
            as: 'fromTerritory',
            attributes: ['id', 'name']
          }]
        }
      ]
    });

    if (!territory) {
      return res.status(404).json({
        success: false,
        message: 'Territorio non trovato'
      });
    }

    res.json({
      success: true,
      data: territory
    });
  } catch (error) {
    console.error('Errore nel recupero del territorio:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Colonizza un territorio (crea un nuovo insediamento)
export const colonizeTerritory = async (req, res) => {
  try {
    const { territoryId } = req.params;
    const { settlementName, settlementType = 'village' } = req.body;
    const playerId = req.user.id;

    // Verifica che il territorio esista e sia disponibile
    const territory = await Territory.findByPk(territoryId);
    if (!territory) {
      return res.status(404).json({
        success: false,
        message: 'Territorio non trovato'
      });
    }

    if (territory.is_occupied) {
      return res.status(400).json({
        success: false,
        message: 'Territorio già occupato'
      });
    }

    // Verifica che il giocatore non abbia già un insediamento in questo territorio
    const existingSettlement = await Settlement.findOne({
      where: {
        territory_id: territoryId,
        player_id: playerId
      }
    });

    if (existingSettlement) {
      return res.status(400).json({
        success: false,
        message: 'Hai già un insediamento in questo territorio'
      });
    }

    // Crea il nuovo insediamento
    const settlement = await Settlement.create({
      territory_id: territoryId,
      player_id: playerId,
      name: settlementName,
      settlement_type: settlementType,
      level: 1,
      population: 100,
      max_population: 500,
      walls_level: 0,
      garrison_size: 0,
      is_capital: false,
      is_under_siege: false
    });

    // Aggiorna il territorio come occupato
    await territory.update({ is_occupied: true });

    // Recupera l'insediamento con le relazioni
    const newSettlement = await Settlement.findByPk(settlement.id, {
      include: [
        {
          model: Territory,
          as: 'territory',
          include: [{
            model: Region,
            as: 'region'
          }]
        },
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'username']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Territorio colonizzato con successo',
      data: newSettlement
    });
  } catch (error) {
    console.error('Errore nella colonizzazione del territorio:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni gli insediamenti del giocatore
export const getPlayerSettlements = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const settlements = await Settlement.findAll({
      where: { player_id: playerId },
      include: [
        {
          model: Territory,
          as: 'territory',
          include: [{
            model: Region,
            as: 'region'
          }]
        }
      ],
      order: [['created_at', 'ASC']]
    });

    res.json({
      success: true,
      data: settlements
    });
  } catch (error) {
    console.error('Errore nel recupero degli insediamenti del giocatore:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni dettagli di un insediamento specifico
export const getSettlementById = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const playerId = req.user.id;
    
    const settlement = await Settlement.findOne({
      where: {
        id: settlementId,
        player_id: playerId
      },
      include: [
        {
          model: Territory,
          as: 'territory',
          include: [{
            model: Region,
            as: 'region'
          }]
        },
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'username']
        }
      ]
    });

    if (!settlement) {
      return res.status(404).json({
        success: false,
        message: 'Insediamento non trovato'
      });
    }

    res.json({
      success: true,
      data: settlement
    });
  } catch (error) {
    console.error('Errore nel recupero dell\'insediamento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Aggiorna un insediamento
export const updateSettlement = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const playerId = req.user.id;
    const { name, walls_level, garrison_size } = req.body;
    
    const settlement = await Settlement.findOne({
      where: {
        id: settlementId,
        player_id: playerId
      }
    });

    if (!settlement) {
      return res.status(404).json({
        success: false,
        message: 'Insediamento non trovato'
      });
    }

    // Aggiorna solo i campi forniti
    const updateData = {};
    if (name) updateData.name = name;
    if (walls_level !== undefined) updateData.walls_level = walls_level;
    if (garrison_size !== undefined) updateData.garrison_size = garrison_size;

    await settlement.update(updateData);

    // Recupera l'insediamento aggiornato
    const updatedSettlement = await Settlement.findByPk(settlement.id, {
      include: [
        {
          model: Territory,
          as: 'territory',
          include: [{
            model: Region,
            as: 'region'
          }]
        },
        {
          model: Player,
          as: 'player',
          attributes: ['id', 'username']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Insediamento aggiornato con successo',
      data: updatedSettlement
    });
  } catch (error) {
    console.error('Errore nell\'aggiornamento dell\'insediamento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};