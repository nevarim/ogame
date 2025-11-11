import BuildingBonusService from '../services/buildingBonusService.js';

/**
 * Controller per gestire i bonus degli edifici
 */

/**
 * Ottiene i bonus di produzione per il giocatore
 * @route GET /api/building-bonus/production
 */
export const getProductionBonuses = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const bonuses = await BuildingBonusService.calculateProductionBonuses(playerId);
    
    res.json({
      success: true,
      data: bonuses
    });
  } catch (error) {
    console.error('Errore nel recupero dei bonus di produzione:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene i bonus di storage per il giocatore
 * @route GET /api/building-bonus/storage
 */
export const getStorageBonuses = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const bonuses = await BuildingBonusService.calculateStorageBonuses(playerId);
    
    res.json({
      success: true,
      data: bonuses
    });
  } catch (error) {
    console.error('Errore nel recupero dei bonus di storage:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene un riepilogo completo dei bonus per il giocatore
 * @route GET /api/building-bonus/summary
 */
export const getBonusSummary = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const summary = await BuildingBonusService.getBonusSummary(playerId);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Errore nel recupero del riepilogo bonus:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Forza l'aggiornamento della produzione per il giocatore (per test)
 * @route POST /api/building-bonus/update-production
 */
export const forceProductionUpdate = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { timeElapsed = 3600 } = req.body; // Default: 1 ora
    
    const updatedResources = await BuildingBonusService.applyProductionBonuses(
      playerId, 
      timeElapsed
    );
    
    res.json({
      success: true,
      message: `Aggiornate ${updatedResources} risorse`,
      data: {
        updatedResources,
        timeElapsed
      }
    });
  } catch (error) {
    console.error('Errore nell\'aggiornamento forzato della produzione:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};