/**
 * Dati di esempio per gli edifici del gioco
 * Questi dati verranno inseriti nel database durante l'inizializzazione
 */

export const buildingsData = [
  // Edifici per la razza Umana (race_id: 1)
  {
    name: 'Miniera di Metallo',
    type: 'RESOURCE_PRODUCTION',
    race_id: 1,
    max_level: 30,
    description: 'Estrae metallo dalle profondità del pianeta. Ogni livello aumenta la produzione.',
    resource_production: {
      metal: 30
    },
    resource_storage: {
      metal: 500
    },
    build_cost: {
      metal: 60,
      crystal: 15
    },
    build_time: 300, // 5 minuti
    requirements: {}
  },
  {
    name: 'Miniera di Cristallo',
    type: 'RESOURCE_PRODUCTION',
    race_id: 1,
    max_level: 30,
    description: 'Estrae cristalli preziosi. Ogni livello aumenta la produzione.',
    resource_production: {
      crystal: 20
    },
    resource_storage: {
      crystal: 500
    },
    build_cost: {
      metal: 48,
      crystal: 24
    },
    build_time: 360, // 6 minuti
    requirements: {}
  },
  {
    name: 'Sintetizzatore di Deuterio',
    type: 'RESOURCE_PRODUCTION',
    race_id: 1,
    max_level: 30,
    description: 'Produce deuterio, combustibile essenziale per le navi spaziali.',
    resource_production: {
      deuterium: 10
    },
    resource_storage: {
      deuterium: 500
    },
    build_cost: {
      metal: 225,
      crystal: 75
    },
    build_time: 450, // 7.5 minuti
    requirements: {}
  },
  {
    name: 'Centrale Solare',
    type: 'ENERGY_PRODUCTION',
    race_id: 1,
    max_level: 30,
    description: 'Fornisce energia per alimentare le strutture del pianeta.',
    resource_production: {
      energy: 20
    },
    build_cost: {
      metal: 75,
      crystal: 30
    },
    build_time: 240, // 4 minuti
    requirements: {}
  },
  {
    name: 'Deposito di Metallo',
    type: 'STORAGE',
    race_id: 1,
    max_level: 20,
    description: 'Aumenta la capacità di stoccaggio del metallo.',
    resource_storage: {
      metal: 5000
    },
    build_cost: {
      metal: 1000
    },
    build_time: 180, // 3 minuti
    requirements: {}
  },
  {
    name: 'Deposito di Cristallo',
    type: 'STORAGE',
    race_id: 1,
    max_level: 20,
    description: 'Aumenta la capacità di stoccaggio del cristallo.',
    resource_storage: {
      crystal: 5000
    },
    build_cost: {
      metal: 1000,
      crystal: 500
    },
    build_time: 180, // 3 minuti
    requirements: {}
  },
  {
    name: 'Serbatoio di Deuterio',
    type: 'STORAGE',
    race_id: 1,
    max_level: 20,
    description: 'Aumenta la capacità di stoccaggio del deuterio.',
    resource_storage: {
      deuterium: 5000
    },
    build_cost: {
      metal: 1000,
      crystal: 1000
    },
    build_time: 180, // 3 minuti
    requirements: {}
  },
  {
    name: 'Fabbrica di Robot',
    type: 'PRODUCTION_FACILITY',
    race_id: 1,
    max_level: 10,
    description: 'Accelera la costruzione di edifici e navi.',
    build_cost: {
      metal: 400,
      crystal: 120,
      deuterium: 200
    },
    build_time: 600, // 10 minuti
    requirements: {}
  },
  {
    name: 'Cantiere Navale',
    type: 'MILITARY_FACILITY',
    race_id: 1,
    max_level: 12,
    description: 'Permette la costruzione di navi da guerra e cargo.',
    build_cost: {
      metal: 400,
      crystal: 200,
      deuterium: 100
    },
    build_time: 720, // 12 minuti
    requirements: {
      buildings: {
        'PRODUCTION_FACILITY': 2
      }
    }
  },
  {
    name: 'Laboratorio di Ricerca',
    type: 'RESEARCH_FACILITY',
    race_id: 1,
    max_level: 12,
    description: 'Permette di sviluppare nuove tecnologie.',
    build_cost: {
      metal: 200,
      crystal: 400,
      deuterium: 200
    },
    build_time: 600, // 10 minuti
    requirements: {}
  },
  {
    name: 'Alleanza Depot',
    type: 'SPECIAL_FACILITY',
    race_id: 1,
    max_level: 8,
    description: 'Permette il commercio e il supporto tra membri dell\'alleanza.',
    build_cost: {
      metal: 20000,
      crystal: 40000
    },
    build_time: 1800, // 30 minuti
    requirements: {
      buildings: {
        'STORAGE': 2
      }
    }
  },
  {
    name: 'Deposito di Difesa',
    type: 'DEFENSE_FACILITY',
    race_id: 1,
    max_level: 8,
    description: 'Aumenta la capacità difensiva del pianeta.',
    combat_bonus: {
      defense: 10
    },
    build_cost: {
      metal: 10000,
      crystal: 10000
    },
    build_time: 900, // 15 minuti
    requirements: {
      buildings: {
        'MILITARY_FACILITY': 1
      }
    }
  },

  // Edifici per la razza Aliena (race_id: 2)
  {
    name: 'Estrattore di Metallo Alieno',
    type: 'RESOURCE_PRODUCTION',
    race_id: 2,
    max_level: 30,
    description: 'Tecnologia aliena avanzata per l\'estrazione di metallo.',
    resource_production: {
      metal: 35
    },
    resource_storage: {
      metal: 600
    },
    build_cost: {
      metal: 50,
      crystal: 20
    },
    build_time: 280,
    requirements: {}
  },
  {
    name: 'Raccoglitore di Cristallo',
    type: 'RESOURCE_PRODUCTION',
    race_id: 2,
    max_level: 30,
    description: 'Raccoglie cristalli usando tecnologia di risonanza aliena.',
    resource_production: {
      crystal: 25
    },
    resource_storage: {
      crystal: 600
    },
    build_cost: {
      metal: 40,
      crystal: 30
    },
    build_time: 320,
    requirements: {}
  },
  {
    name: 'Generatore di Energia Psichica',
    type: 'ENERGY_PRODUCTION',
    race_id: 2,
    max_level: 30,
    description: 'Sfrutta l\'energia psichica per alimentare le strutture.',
    resource_production: {
      energy: 25
    },
    build_cost: {
      metal: 60,
      crystal: 40
    },
    build_time: 200,
    requirements: {}
  },
  {
    name: 'Camera di Crescita',
    type: 'PRODUCTION_FACILITY',
    race_id: 2,
    max_level: 10,
    description: 'Accelera la crescita delle strutture organiche aliene.',
    build_cost: {
      metal: 300,
      crystal: 150,
      deuterium: 150
    },
    build_time: 540,
    requirements: {}
  },
  {
    name: 'Nido di Riproduzione',
    type: 'MILITARY_FACILITY',
    race_id: 2,
    max_level: 12,
    description: 'Produce creature da guerra aliene.',
    build_cost: {
      metal: 350,
      crystal: 250,
      deuterium: 150
    },
    build_time: 660,
    requirements: {
      buildings: {
        'PRODUCTION_FACILITY': 2
      }
    }
  }
];

export default buildingsData;