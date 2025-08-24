const buildingData = {
  umani: {
    produzione: [
      {
        name: 'Fattoria Avanzata',
        type: 'production',
        description: 'Produce viveri con tecniche moderne',
        resourceProduction: { viveri_esotici: 10 },
        buildTime: 600
      },
      {
        name: 'Miniera Versatile',
        type: 'production',
        description: 'Estrae vari tipi di minerali',
        resourceProduction: { minerale_runico: 8, cristalli_magici: 4 },
        buildTime: 800
      }
    ],
    militari: [
      {
        name: 'Caserma Tattica',
        type: 'military',
        description: 'Centro di addestramento truppe specializzate',
        combatBonus: { training_speed: 0.15, troop_power: 0.1 },
        buildTime: 1200
      }
    ],
    magici: [
      {
        name: 'Torre del Mago',
        type: 'magic',
        description: 'Aumenta la potenza magica e la ricerca',
        combatBonus: { magic_power: 0.2, research_speed: 0.1 },
        buildTime: 1000
      }
    ]
  },
  elfi: {
    produzione: [
      {
        name: 'Boschetto Sacro',
        type: 'production',
        description: 'Produce legname incantato',
        resourceProduction: { legname_incantato: 12 },
        buildTime: 700
      },
      {
        name: 'Giardino Astrale',
        type: 'production',
        description: 'Genera influsso astrale',
        resourceProduction: { influsso_astrale: 8 },
        buildTime: 900
      }
    ],
    militari: [
      {
        name: 'Campo di Tiro',
        type: 'military',
        description: 'Addestra arcieri d\'élite',
        combatBonus: { ranged_damage: 0.2, accuracy: 0.15 },
        buildTime: 1100
      }
    ],
    magici: [
      {
        name: 'Santuario Naturale',
        type: 'magic',
        description: 'Potenzia la magia della natura',
        combatBonus: { nature_magic: 0.25 },
        buildTime: 1300
      }
    ]
  },
  nani: {
    produzione: [
      {
        name: 'Forgia Runica',
        type: 'production',
        description: 'Produce minerale runico di alta qualità',
        resourceProduction: { minerale_runico: 15 },
        buildTime: 1000
      },
      {
        name: 'Miniera Profonda',
        type: 'production',
        description: 'Estrae cristalli magici puri',
        resourceProduction: { cristalli_magici: 10 },
        buildTime: 1200
      }
    ],
    militari: [
      {
        name: 'Arsenale Nanico',
        type: 'military',
        description: 'Produce armi e armature potenziate',
        combatBonus: { armor: 0.2, weapon_power: 0.15 },
        buildTime: 1400
      }
    ],
    magici: [
      {
        name: 'Camera delle Rune',
        type: 'magic',
        description: 'Centro di incantamento runico',
        combatBonus: { rune_power: 0.3 },
        buildTime: 1600
      }
    ]
  },
  halfling: {
    produzione: [
      {
        name: 'Dispensa Abbondante',
        type: 'production',
        description: 'Produce e conserva viveri',
        resourceProduction: { viveri_esotici: 12 },
        resourceStorage: { viveri_esotici: 1000 },
        buildTime: 500
      },
      {
        name: 'Mercato Agile',
        type: 'production',
        description: 'Genera oro attraverso il commercio',
        resourceProduction: { monete_oro: 8 },
        buildTime: 600
      }
    ],
    militari: [
      {
        name: 'Centro di Guerriglia',
        type: 'military',
        description: 'Addestra truppe veloci e furtive',
        combatBonus: { speed: 0.2, stealth: 0.15 },
        buildTime: 800
      }
    ],
    magici: [
      {
        name: 'Rifugio delle Bestiole',
        type: 'magic',
        description: 'Addestra creature piccole ma letali',
        combatBonus: { small_beast_power: 0.25 },
        buildTime: 900
      }
    ]
  },
  gnomi: {
    produzione: [
      {
        name: 'Laboratorio Caotico',
        type: 'production',
        description: 'Genera risorse in modo imprevedibile',
        resourceProduction: { cristalli_magici: 8, essenza_spirituale: 6 },
        buildTime: 700
      },
      {
        name: 'Officina Automatizzata',
        type: 'production',
        description: 'Produce risorse con macchine bizzarre',
        resourceProduction: { conoscenza_arcana: 10 },
        buildTime: 800
      }
    ],
    militari: [
      {
        name: 'Fabbrica di Automi',
        type: 'military',
        description: 'Crea unità meccaniche imprevedibili',
        combatBonus: { mechanical_power: 0.2, unpredictability: 0.15 },
        buildTime: 1000
      }
    ],
    magici: [
      {
        name: 'Torre degli Esperimenti',
        type: 'magic',
        description: 'Centro di ricerca magica sperimentale',
        combatBonus: { experimental_magic: 0.3, instability: 0.1 },
        buildTime: 1100
      }
    ]
  },
  mezzelfi: {
    produzione: [
      {
        name: 'Centro di Equilibrio',
        type: 'production',
        description: 'Produce risorse in modo bilanciato',
        resourceProduction: { legname_incantato: 6, cristalli_magici: 6 },
        buildTime: 800
      },
      {
        name: 'Giardino Ibrido',
        type: 'production',
        description: 'Combina magia naturale ed artificiale',
        resourceProduction: { influsso_astrale: 5, essenza_spirituale: 5 },
        buildTime: 900
      }
    ],
    militari: [
      {
        name: 'Accademia Versatile',
        type: 'military',
        description: 'Addestra truppe con abilità miste',
        combatBonus: { hybrid_power: 0.2, adaptability: 0.15 },
        buildTime: 1100
      }
    ],
    magici: [
      {
        name: 'Nexus Arcano',
        type: 'magic',
        description: 'Fonde diverse forme di magia',
        combatBonus: { magic_fusion: 0.25 },
        buildTime: 1200
      }
    ]
  },
  mezzorchi: {
    produzione: [
      {
        name: 'Campo di Razzia',
        type: 'production',
        description: 'Genera risorse attraverso il saccheggio',
        resourceProduction: { monete_oro: 12, viveri_esotici: 8 },
        buildTime: 600
      },
      {
        name: 'Arena del Sangue',
        type: 'production',
        description: 'Produce essenza spirituale attraverso il combattimento',
        resourceProduction: { essenza_spirituale: 10 },
        buildTime: 800
      }
    ],
    militari: [
      {
        name: 'Fortezza del Terrore',
        type: 'military',
        description: 'Addestra truppe brutali e intimidenti',
        combatBonus: { brute_force: 0.25, intimidation: 0.15 },
        buildTime: 1200
      }
    ],
    magici: [
      {
        name: 'Altare della Furia',
        type: 'magic',
        description: 'Potenzia la magia del sangue e della rabbia',
        combatBonus: { rage_magic: 0.3 },
        buildTime: 1400
      }
    ]
  }
};

module.exports = buildingData;