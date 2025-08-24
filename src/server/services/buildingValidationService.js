const buildingsList = require('../data/buildingsList');

class BuildingValidationService {
  static validateBuilding(buildingName, race) {
    // Verifica che la razza sia valida
    if (!buildingsList[race]) {
      throw new Error(`Razza non valida: ${race}`);
    }

    // Cerca l'edificio nella lista della razza specificata
    const buildingExists = buildingsList[race].some(building => building.name === buildingName);

    if (!buildingExists) {
      throw new Error(`Edificio '${buildingName}' non esiste per la razza ${race}`);
    }

    return true;
  }

  static getBuildingInfo(buildingName, race) {
    if (!buildingsList[race]) {
      throw new Error(`Razza non valida: ${race}`);
    }

    const buildingInfo = buildingsList[race].find(building => building.name === buildingName);

    if (!buildingInfo) {
      throw new Error(`Edificio '${buildingName}' non trovato per la razza ${race}`);
    }

    return buildingInfo;
  }

  static getAvailableBuildings(race) {
    if (!buildingsList[race]) {
      throw new Error(`Razza non valida: ${race}`);
    }

    return buildingsList[race];
  }

  static getBuildingsByType(race, type) {
    if (!buildingsList[race]) {
      throw new Error(`Razza non valida: ${race}`);
    }

    return buildingsList[race].filter(building => building.type === type);
  }
}

module.exports = BuildingValidationService;