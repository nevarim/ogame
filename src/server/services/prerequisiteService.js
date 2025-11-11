import Building from '../models/Building.js';
import PlayerBuilding from '../models/PlayerBuilding.js';
import PlayerResearch from '../models/PlayerResearch.js';
import Research from '../models/Research.js';

/**
 * Servizio per la validazione dei prerequisiti degli edifici
 */
class PrerequisiteService {
  
  /**
   * Verifica se un giocatore soddisfa tutti i prerequisiti per costruire un edificio
   * @param {number} playerId - ID del giocatore
   * @param {number} buildingId - ID dell'edificio da costruire
   * @returns {Promise<{canBuild: boolean, missingRequirements: Array}>}
   */
  static async validateBuildingPrerequisites(playerId, buildingId) {
    try {
      const building = await Building.findByPk(buildingId);
      if (!building) {
        return {
          canBuild: false,
          missingRequirements: ['Edificio non trovato']
        };
      }

      const missingRequirements = [];
      const requirements = building.requirements || {};

      // Verifica prerequisiti degli edifici
      if (requirements.buildings) {
        const buildingRequirements = await this.validateBuildingRequirements(
          playerId, 
          requirements.buildings
        );
        missingRequirements.push(...buildingRequirements);
      }

      // Verifica prerequisiti delle ricerche
      if (requirements.research) {
        const researchRequirements = await this.validateResearchRequirements(
          playerId, 
          requirements.research
        );
        missingRequirements.push(...researchRequirements);
      }

      // Verifica livello minimo del giocatore
      if (requirements.playerLevel) {
        const playerLevelRequirement = await this.validatePlayerLevel(
          playerId, 
          requirements.playerLevel
        );
        if (playerLevelRequirement) {
          missingRequirements.push(playerLevelRequirement);
        }
      }

      return {
        canBuild: missingRequirements.length === 0,
        missingRequirements
      };

    } catch (error) {
      console.error('Errore nella validazione dei prerequisiti:', error);
      return {
        canBuild: false,
        missingRequirements: ['Errore nella validazione dei prerequisiti']
      };
    }
  }

  /**
   * Valida i prerequisiti degli edifici
   * @param {number} playerId - ID del giocatore
   * @param {Object} buildingRequirements - Requisiti degli edifici
   * @returns {Promise<Array>} - Array di requisiti mancanti
   */
  static async validateBuildingRequirements(playerId, buildingRequirements) {
    const missingRequirements = [];

    for (const [buildingType, requiredLevel] of Object.entries(buildingRequirements)) {
      try {
        // Trova l'edificio richiesto per tipo
        const requiredBuilding = await Building.findOne({
          where: { type: buildingType }
        });

        if (!requiredBuilding) {
          missingRequirements.push(`Tipo di edificio '${buildingType}' non trovato`);
          continue;
        }

        // Verifica se il giocatore ha l'edificio al livello richiesto
        const playerBuilding = await PlayerBuilding.findOne({
          where: {
            player_id: playerId,
            building_id: requiredBuilding.id
          }
        });

        if (!playerBuilding || playerBuilding.level < requiredLevel) {
          const currentLevel = playerBuilding ? playerBuilding.level : 0;
          missingRequirements.push(
            `${requiredBuilding.name} livello ${requiredLevel} richiesto (attuale: ${currentLevel})`
          );
        }
      } catch (error) {
        console.error(`Errore nella validazione dell'edificio ${buildingType}:`, error);
        missingRequirements.push(`Errore nella validazione dell'edificio ${buildingType}`);
      }
    }

    return missingRequirements;
  }

  /**
   * Valida i prerequisiti delle ricerche
   * @param {number} playerId - ID del giocatore
   * @param {Object} researchRequirements - Requisiti delle ricerche
   * @returns {Promise<Array>} - Array di requisiti mancanti
   */
  static async validateResearchRequirements(playerId, researchRequirements) {
    const missingRequirements = [];

    for (const [researchName, requiredLevel] of Object.entries(researchRequirements)) {
      try {
        // Trova la ricerca richiesta
        const requiredResearch = await Research.findOne({
          where: { name: researchName }
        });

        if (!requiredResearch) {
          missingRequirements.push(`Ricerca '${researchName}' non trovata`);
          continue;
        }

        // Verifica se il giocatore ha completato la ricerca al livello richiesto
        const playerResearch = await PlayerResearch.findOne({
          where: {
            player_id: playerId,
            researchId: requiredResearch.id
          }
        });

        if (!playerResearch || playerResearch.livello < requiredLevel) {
          const currentLevel = playerResearch ? playerResearch.livello : 0;
          missingRequirements.push(
            `Ricerca '${researchName}' livello ${requiredLevel} richiesta (attuale: ${currentLevel})`
          );
        }
      } catch (error) {
        console.error(`Errore nella validazione della ricerca ${researchName}:`, error);
        missingRequirements.push(`Errore nella validazione della ricerca ${researchName}`);
      }
    }

    return missingRequirements;
  }

  /**
   * Valida il livello minimo del giocatore
   * @param {number} playerId - ID del giocatore
   * @param {number} requiredLevel - Livello richiesto
   * @returns {Promise<string|null>} - Messaggio di errore o null se valido
   */
  static async validatePlayerLevel(playerId, requiredLevel) {
    try {
      // Qui dovresti implementare la logica per ottenere il livello del giocatore
      // Per ora assumiamo che tutti i giocatori abbiano livello sufficiente
      // In futuro potresti aggiungere un campo 'level' al modello Player
      
      // const player = await Player.findByPk(playerId);
      // if (!player || player.level < requiredLevel) {
      //   return `Livello giocatore ${requiredLevel} richiesto (attuale: ${player ? player.level : 0})`;
      // }
      
      return null;
    } catch (error) {
      console.error('Errore nella validazione del livello giocatore:', error);
      return 'Errore nella validazione del livello giocatore';
    }
  }

  /**
   * Ottiene tutti i prerequisiti di un edificio in formato leggibile
   * @param {number} buildingId - ID dell'edificio
   * @returns {Promise<Object>} - Prerequisiti formattati
   */
  static async getBuildingPrerequisites(buildingId) {
    try {
      const building = await Building.findByPk(buildingId);
      if (!building) {
        return { error: 'Edificio non trovato' };
      }

      const requirements = building.requirements || {};
      const formattedRequirements = {
        buildings: [],
        research: [],
        playerLevel: null
      };

      // Formatta i prerequisiti degli edifici
      if (requirements.buildings) {
        for (const [buildingType, level] of Object.entries(requirements.buildings)) {
          const requiredBuilding = await Building.findOne({
            where: { type: buildingType }
          });
          
          formattedRequirements.buildings.push({
            type: buildingType,
            name: requiredBuilding ? requiredBuilding.name : buildingType,
            level: level
          });
        }
      }

      // Formatta i prerequisiti delle ricerche
      if (requirements.research) {
        for (const [researchName, level] of Object.entries(requirements.research)) {
          formattedRequirements.research.push({
            name: researchName,
            level: level
          });
        }
      }

      // Livello giocatore
      if (requirements.playerLevel) {
        formattedRequirements.playerLevel = requirements.playerLevel;
      }

      return formattedRequirements;

    } catch (error) {
      console.error('Errore nell\'ottenere i prerequisiti:', error);
      return { error: 'Errore nell\'ottenere i prerequisiti' };
    }
  }

  /**
   * Verifica se un edificio può essere aggiornato
   * @param {number} playerId - ID del giocatore
   * @param {number} buildingId - ID dell'edificio
   * @returns {Promise<{canUpgrade: boolean, reason?: string}>}
   */
  static async canUpgradeBuilding(playerId, buildingId) {
    try {
      const playerBuilding = await PlayerBuilding.findOne({
        where: {
          player_id: playerId,
          building_id: buildingId
        },
        include: [{
          model: Building,
          as: 'building'
        }]
      });

      if (!playerBuilding) {
        return {
          canUpgrade: false,
          reason: 'Edificio non posseduto dal giocatore'
        };
      }

      if (playerBuilding.is_upgrading) {
        return {
          canUpgrade: false,
          reason: 'Edificio attualmente in costruzione'
        };
      }

      if (playerBuilding.level >= playerBuilding.building.max_level) {
        return {
          canUpgrade: false,
          reason: 'Edificio già al livello massimo'
        };
      }

      // Verifica prerequisiti per il livello successivo
      const prerequisiteCheck = await this.validateBuildingPrerequisites(
        playerId, 
        buildingId
      );

      if (!prerequisiteCheck.canBuild) {
        return {
          canUpgrade: false,
          reason: `Prerequisiti non soddisfatti: ${prerequisiteCheck.missingRequirements.join(', ')}`
        };
      }

      return { canUpgrade: true };

    } catch (error) {
      console.error('Errore nella verifica dell\'aggiornamento:', error);
      return {
        canUpgrade: false,
        reason: 'Errore nella verifica dell\'aggiornamento'
      };
    }
  }
}

export default PrerequisiteService;