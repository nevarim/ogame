'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Inserisci achievements di base
    await queryInterface.bulkInsert('achievements', [
      // Achievements per edifici
      {
        id: 1,
        name: 'Primo Costruttore',
        description: 'Costruisci il tuo primo edificio',
        icon: 'building',
        category: 'building',
        type: 'milestone',
        difficulty: 'easy',
        points: 10,
        requirements: JSON.stringify({ building_count: 1 }),
        rewards: JSON.stringify({ credits: 100 }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        name: 'Architetto',
        description: 'Costruisci 10 edifici',
        icon: 'blueprint',
        category: 'building',
        type: 'milestone',
        difficulty: 'medium',
        points: 50,
        requirements: JSON.stringify({ building_count: 10 }),
        rewards: JSON.stringify({ credits: 500, resources: { metal: 1000 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        name: 'Maestro Costruttore',
        description: 'Raggiungi livello 10 in qualsiasi edificio',
        icon: 'hammer',
        category: 'building',
        type: 'milestone',
        difficulty: 'hard',
        points: 100,
        requirements: JSON.stringify({ max_building_level: 10 }),
        rewards: JSON.stringify({ credits: 1000, resources: { metal: 2000, crystal: 1000 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      
      // Achievements per risorse
      {
        id: 4,
        name: 'Primo Raccolto',
        description: 'Accumula 1000 unità di metallo',
        icon: 'metal',
        category: 'resource',
        type: 'milestone',
        difficulty: 'easy',
        points: 10,
        requirements: JSON.stringify({ metal: 1000 }),
        rewards: JSON.stringify({ credits: 50 }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 5,
        name: 'Ricco Minatore',
        description: 'Accumula 50000 unità di metallo',
        icon: 'treasure',
        category: 'resource',
        type: 'milestone',
        difficulty: 'medium',
        points: 50,
        requirements: JSON.stringify({ metal: 50000 }),
        rewards: JSON.stringify({ credits: 300, resources: { crystal: 1000 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 6,
        name: 'Collezionista di Cristalli',
        description: 'Accumula 25000 unità di cristallo',
        icon: 'crystal',
        category: 'resource',
        type: 'milestone',
        difficulty: 'medium',
        points: 75,
        requirements: JSON.stringify({ crystal: 25000 }),
        rewards: JSON.stringify({ credits: 400, resources: { deuterium: 500 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      
      // Achievements per flotta
      {
        id: 7,
        name: 'Prima Nave',
        description: 'Costruisci la tua prima nave',
        icon: 'spaceship',
        category: 'fleet',
        type: 'milestone',
        difficulty: 'easy',
        points: 20,
        requirements: JSON.stringify({ fleet_count: 1 }),
        rewards: JSON.stringify({ credits: 150 }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 8,
        name: 'Comandante di Flotta',
        description: 'Possiedi 50 navi',
        icon: 'fleet',
        category: 'fleet',
        type: 'milestone',
        difficulty: 'hard',
        points: 150,
        requirements: JSON.stringify({ fleet_count: 50 }),
        rewards: JSON.stringify({ credits: 1500, resources: { metal: 5000, crystal: 2500 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      
      // Achievements per ricerca
      {
        id: 9,
        name: 'Primo Ricercatore',
        description: 'Completa la tua prima ricerca',
        icon: 'research',
        category: 'research',
        type: 'milestone',
        difficulty: 'easy',
        points: 25,
        requirements: JSON.stringify({ research_count: 1 }),
        rewards: JSON.stringify({ credits: 200 }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 10,
        name: 'Scienziato',
        description: 'Completa 10 ricerche',
        icon: 'scientist',
        category: 'research',
        type: 'milestone',
        difficulty: 'medium',
        points: 100,
        requirements: JSON.stringify({ research_count: 10 }),
        rewards: JSON.stringify({ credits: 800, resources: { crystal: 2000 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      
      // Achievements per combattimento
      {
        id: 11,
        name: 'Prima Vittoria',
        description: 'Vinci il tuo primo combattimento',
        icon: 'victory',
        category: 'combat',
        type: 'milestone',
        difficulty: 'medium',
        points: 50,
        requirements: JSON.stringify({ battles_won: 1 }),
        rewards: JSON.stringify({ credits: 300, resources: { metal: 1000 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 12,
        name: 'Guerriero Veterano',
        description: 'Vinci 25 combattimenti',
        icon: 'warrior',
        category: 'combat',
        type: 'milestone',
        difficulty: 'hard',
        points: 200,
        requirements: JSON.stringify({ battles_won: 25 }),
        rewards: JSON.stringify({ credits: 2000, resources: { metal: 5000, crystal: 3000, deuterium: 1000 } }),
        is_active: true,
        is_hidden: false,
        unlock_condition: null,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('achievements', null, {});
  }
};