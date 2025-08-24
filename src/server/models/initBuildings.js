const Building = require('./Building');
const Race = require('./Race');

async function initializeBuildings() {
  try {
    // Verifica se gli edifici sono già stati inizializzati
    const existingBuildings = await Building.findAll();
    if (existingBuildings.length > 0) {
      console.log('Gli edifici sono già stati inizializzati');
      return;
    }

    // Ottieni gli ID delle razze dal database
    const races = await Race.findAll();
    const raceIds = {};
    races.forEach(race => {
      raceIds[race.name.toLowerCase()] = race.id;
    });

    // Creazione degli edifici per ogni razza
    const buildings = [
      // Edifici Umani
      {
        name: 'Caserma',
        type: 'military',
        raceId: raceIds['umani'],
        description: 'Addestra Fanteria e Arcieri',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 100, "minerale_runico": 50},
        combatBonus: {"training_speed": 0.1},
        buildTime: 1200,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Scuderia',
        type: 'military',
        raceId: raceIds['umani'],
        description: 'Addestra Cavalieri e Unità montate',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 150, "minerale_runico": 75},
        combatBonus: {"cavalry_power": 0.15},
        buildTime: 1500,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Accademia di Magia',
        type: 'magic',
        raceId: raceIds['umani'],
        description: 'Addestra Maghi di Battaglia',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 200, "conoscenza_arcana": 100},
        combatBonus: {"magic_power": 0.2},
        buildTime: 1800,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: "Officina d'Assedio",
        type: 'military',
        raceId: raceIds['umani'],
        description: 'Produce Cannoniere e macchine da guerra',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 200, "legname_incantato": 150},
        combatBonus: {"siege_power": 0.2},
        buildTime: 2000,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Forgia Reale',
        type: 'production',
        raceId: raceIds['umani'],
        description: 'Potenzia equipaggiamento e ricerca bellica',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 250, "cristalli_magici": 100},
        combatBonus: {"equipment_power": 0.15},
        buildTime: 1600,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Torre di Guardia',
        type: 'defense',
        raceId: raceIds['umani'],
        description: 'Difesa della città',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 120, "minerale_runico": 80},
        combatBonus: {"defense": 0.2},
        buildTime: 1400,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Segheria Incantata',
        type: 'production',
        raceId: raceIds['umani'],
        description: 'Produce Legname Incantato',
        resourceProduction: {"legname_incantato": 10},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 100},
        combatBonus: {},
        buildTime: 1000,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: "Zecca d'Oro",
        type: 'production',
        raceId: raceIds['umani'],
        description: "Produce Monete d'Oro",
        resourceProduction: {"monete_oro": 8},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 150, "cristalli_magici": 50},
        combatBonus: {},
        buildTime: 1200,
        status: 'inactive',
        baseLevel: 1
      },

      // Edifici Elfi
      {
        name: 'Padiglione della Foresta',
        type: 'military',
        raceId: raceIds['elfi'],
        description: 'Addestra Guardia Elfica',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 120, "cristalli_magici": 60},
        combatBonus: {"elf_guard_power": 0.15},
        buildTime: 1300,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Tana degli Arcieri',
        type: 'military',
        raceId: raceIds['elfi'],
        description: 'Addestra Arcieri Elfi',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 100, "cristalli_magici": 50},
        combatBonus: {"archer_power": 0.2},
        buildTime: 1100,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Albero Druido',
        type: 'magic',
        raceId: raceIds['elfi'],
        description: 'Addestra Druidi e potenzia magie naturali',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 180, "essenza_naturale": 90},
        combatBonus: {"nature_magic": 0.25},
        buildTime: 1600,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Cerchio delle Antiche Radici',
        type: 'magic',
        raceId: raceIds['elfi'],
        description: 'Unità magico-naturali',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 200, "essenza_naturale": 100},
        combatBonus: {"nature_units": 0.2},
        buildTime: 1800,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Altare della Vita',
        type: 'support',
        raceId: raceIds['elfi'],
        description: 'Cura truppe e protegge la città',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 150, "essenza_naturale": 75},
        combatBonus: {"healing": 0.15, "protection": 0.1},
        buildTime: 1500,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Osservatorio Lunare',
        type: 'research',
        raceId: raceIds['elfi'],
        description: 'Ricerca magica e visione lontana',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 220, "conoscenza_arcana": 110},
        combatBonus: {"research_speed": 0.2},
        buildTime: 1700,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Bosco Vivente',
        type: 'production',
        raceId: raceIds['elfi'],
        description: 'Produce Legname Incantato',
        resourceProduction: {"legname_incantato": 12},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 90},
        combatBonus: {},
        buildTime: 1000,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: "Tempio dell'Armonia",
        type: 'production',
        raceId: raceIds['elfi'],
        description: "Genera Monete d'Oro in modo pacifico",
        resourceProduction: {"monete_oro": 10},
        resourceStorage: {},
        resourceCost: {"cristalli_magici": 130, "essenza_naturale": 65},
        combatBonus: {},
        buildTime: 1200,
        status: 'inactive',
        baseLevel: 1
      },

      // Edifici Nani
      {
        name: 'Forgia da Battaglia',
        type: 'military',
        raceId: raceIds['nani'],
        description: 'Addestra Guerrieri e Fabbri da Guerra',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 150, "legname_incantato": 75},
        combatBonus: {"dwarf_warrior_power": 0.2},
        buildTime: 1400,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Gilda degli Ingegneri',
        type: 'production',
        raceId: raceIds['nani'],
        description: 'Costruisce Golem e armi tecnologiche',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 200, "cristalli_magici": 100},
        combatBonus: {"engineering_power": 0.15},
        buildTime: 1600,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Accademia delle Miniere',
        type: 'production',
        raceId: raceIds['nani'],
        description: 'Addestra difensori e migliora raccolta',
        resourceProduction: {"minerale_runico": 5},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 180, "cristalli_magici": 90},
        combatBonus: {"mining_efficiency": 0.2},
        buildTime: 1500,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Magazzino Runico',
        type: 'storage',
        raceId: raceIds['nani'],
        description: 'Conserva e potenzia risorse minerarie',
        resourceProduction: {},
        resourceStorage: {"minerale_runico": 2000, "cristalli_magici": 1000},
        resourceCost: {"minerale_runico": 120, "legname_incantato": 60},
        combatBonus: {},
        buildTime: 1000,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Torre Runica',
        type: 'magic',
        raceId: raceIds['nani'],
        description: 'Ricerca magica runica e difesa',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 250, "cristalli_magici": 125},
        combatBonus: {"rune_power": 0.25},
        buildTime: 1800,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Mura di Pietra',
        type: 'defense',
        raceId: raceIds['nani'],
        description: 'Alta difesa perimetrale',
        resourceProduction: {},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 300, "legname_incantato": 150},
        combatBonus: {"wall_defense": 0.3},
        buildTime: 2000,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Miniera di Runite',
        type: 'production',
        raceId: raceIds['nani'],
        description: 'Produce Minerale Runico',
        resourceProduction: {"minerale_runico": 15},
        resourceStorage: {},
        resourceCost: {"legname_incantato": 140, "cristalli_magici": 70},
        combatBonus: {},
        buildTime: 1300,
        status: 'inactive',
        baseLevel: 1
      },
      {
        name: 'Tesoreria Nascosta',
        type: 'production',
        raceId: raceIds['nani'],
        description: "Produce Monete d'Oro in sicurezza",
        resourceProduction: {"monete_oro": 12},
        resourceStorage: {},
        resourceCost: {"minerale_runico": 180, "cristalli_magici": 90},
        combatBonus: {},
        buildTime: 1400,
        status: 'inactive',
        baseLevel: 1
      }
    ];

    // Inserimento degli edifici nel database
    await Building.bulkCreate(buildings);
    console.log('Edifici inizializzati con successo');
  } catch (error) {
    console.error('Errore durante l\'inizializzazione degli edifici:', error);
    throw error;
  }
}

module.exports = initializeBuildings;