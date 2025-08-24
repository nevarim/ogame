const researchData = {
  umani: {
    economia: [
      {
        name: 'Burocrazia Efficiente',
        description: 'Riduce tempi e costi delle costruzioni',
        effects: { buildingTime: -0.1, buildingCost: -0.1 }
      },
      {
        name: 'Addestramento Rapido',
        description: 'Diminuisce tempo di addestramento delle truppe',
        effects: { trainingTime: -0.15 }
      }
    ],
    militare: [
      {
        name: 'Tattiche Militari Avanzate',
        description: 'Bonus al danno in attacco',
        effects: { attackDamage: 0.15 }
      },
      {
        name: 'Campi di Addestramento Ottimizzati',
        description: 'Truppe leggere più forti',
        effects: { lightTroopsPower: 0.2 }
      }
    ],
    magia: [
      {
        name: 'Evocazione Controllata',
        description: 'Riduce il consumo di risorse delle bestie',
        effects: { beastResourceCost: -0.2 }
      },
      {
        name: 'Comando Magico',
        description: 'Migliora sinergia tra esercito e creature',
        effects: { armyBeastSynergy: 0.15 }
      }
    ],
    difesa: [
      {
        name: 'Architettura Difensiva',
        description: 'Torri e mura più resistenti',
        effects: { defensiveStructuresHealth: 0.2 }
      },
      {
        name: 'Controspionaggio',
        description: 'Rileva spie e sabotatori',
        effects: { spyDetection: 0.25 }
      }
    ],
    specializzazione: [
      {
        name: 'Integrazione Culturale',
        description: 'Sblocca bonus minori da altre razze',
        effects: { otherRaceBonuses: 0.1 }
      },
      {
        name: 'Spirito Imprenditoriale',
        description: 'Incrementa oro da commercio',
        effects: { tradeGoldBonus: 0.2 }
      }
    ]
  },
  elfi: {
    economia: [
      {
        name: 'Agricoltura Arcana',
        description: 'Incrementa produzione di viveri',
        effects: { foodProduction: 0.2 }
      },
      {
        name: 'Silvicoltura Sacra',
        description: 'Aumenta produzione di legname incantato',
        effects: { enchantedWoodProduction: 0.25 }
      }
    ],
    militare: [
      {
        name: 'Precisione Elfica',
        description: 'Aumenta critico e schivata truppe',
        effects: { criticalChance: 0.15, dodgeChance: 0.15 }
      },
      {
        name: 'Maestria con l\'Arco',
        description: 'Aumenta danno truppe a distanza',
        effects: { rangedDamage: 0.25 }
      }
    ],
    magia: [
      {
        name: 'Simbiosi con la Natura',
        description: 'Bestie volanti più efficienti',
        effects: { flyingBeastEfficiency: 0.2 }
      },
      {
        name: 'Magia della Luce',
        description: 'Aumenta il potere magico offensivo',
        effects: { magicDamage: 0.2 }
      }
    ],
    difesa: [
      {
        name: 'Barriere Naturali',
        description: 'Edifici più resistenti agli incantesimi nemici',
        effects: { magicResistance: 0.25 }
      },
      {
        name: 'Mantello d\'Illusione',
        description: 'Aumenta occultamento e difesa passiva',
        effects: { stealth: 0.2, passiveDefense: 0.15 }
      }
    ],
    specializzazione: [
      {
        name: 'Saggezza Millenaria',
        description: 'Ricerca più veloce',
        effects: { researchSpeed: 0.2 }
      },
      {
        name: 'Contemplazione Astrale',
        description: 'Sblocca Influsso Astrale bonus',
        effects: { astralInfluenceBonus: 0.15 }
      }
    ]
  },
  nani: {
    economia: [
      {
        name: 'Fusione Efficiente',
        description: 'Aumenta produzione minerale runico',
        effects: { runicMineralProduction: 0.25 }
      },
      {
        name: 'Miniere Stratificate',
        description: 'Bonus produzione cristalli magici',
        effects: { magicCrystalProduction: 0.2 }
      }
    ],
    militare: [
      {
        name: 'Maestria del Martello',
        description: 'Potenzia truppe corazzate',
        effects: { armoredTroopsPower: 0.25 }
      },
      {
        name: 'Linea Difensiva',
        description: 'Bonus in difesa contro assedi',
        effects: { siegeDefense: 0.3 }
      }
    ],
    magia: [
      {
        name: 'Runeforgia',
        description: 'Migliora qualità delle evocazioni meccaniche',
        effects: { mechanicalSummonQuality: 0.25 }
      },
      {
        name: 'Gemme Incantate',
        description: 'Bestie corazzate più resistenti',
        effects: { armoredBeastDefense: 0.2 }
      }
    ],
    difesa: [
      {
        name: 'Architettura Runica',
        description: 'Bonus enormi a strutture difensive',
        effects: { defensiveStructuresBonus: 0.3 }
      },
      {
        name: 'Magia Protettiva',
        description: 'Riduce danni da magie nemiche',
        effects: { magicDamageReduction: 0.25 }
      }
    ],
    specializzazione: [
      {
        name: 'Memoria degli Avi',
        description: 'Bonus alle ricerche difensive',
        effects: { defensiveResearchBonus: 0.2 }
      },
      {
        name: 'Tecniche Ancestrali',
        description: 'Sblocca potenziamenti unici per golem e torri',
        effects: { golemAndTowerBonus: 0.25 }
      }
    ]
  },
  halfling: {
    economia: [
      {
        name: 'Gestione delle Dispense',
        description: 'Aumenta produzione e conservazione viveri',
        effects: { foodProduction: 0.2, foodStorage: 0.2 }
      },
      {
        name: 'Scambi Agili',
        description: 'Aumenta guadagni da commercio',
        effects: { tradeIncome: 0.25 }
      }
    ],
    militare: [
      {
        name: 'Tattiche di Guerriglia',
        description: 'Bonus in battaglie lampo',
        effects: { quickBattleBonus: 0.2 }
      },
      {
        name: 'Mobilità di Squadra',
        description: 'Truppe leggere più rapide',
        effects: { lightTroopsSpeed: 0.3 }
      }
    ],
    magia: [
      {
        name: 'Addestramento delle Bestiole',
        description: 'Bestie piccole più efficaci',
        effects: { smallBeastEfficiency: 0.25 }
      },
      {
        name: 'Aura Camaleontica',
        description: 'Bestie con occultamento naturale',
        effects: { beastStealth: 0.2 }
      }
    ],
    difesa: [
      {
        name: 'Trappole Ingannevoli',
        description: 'Difesa contro incursioni',
        effects: { raidDefense: 0.25 }
      },
      {
        name: 'Fuga Pianificata',
        description: 'Riduce perdite in ritirata',
        effects: { retreatLossReduction: 0.3 }
      }
    ],
    specializzazione: [
      {
        name: 'Astuzia Nascosta',
        description: 'Bonus spionaggio',
        effects: { spyingBonus: 0.25 }
      },
      {
        name: 'Rete di Contatti',
        description: 'Accelera raccolta informazioni e risorse rare',
        effects: { informationGathering: 0.2, rareResourceGathering: 0.15 }
      }
    ]
  },
  gnomi: {
    economia: [
      {
        name: 'Riciclo Creativo',
        description: 'Recupera parte delle risorse spese',
        effects: { resourceRecovery: 0.15 }
      },
      {
        name: 'Produzione Automatizzata',
        description: 'Aumenta efficienza nei laboratori',
        effects: { laboratoryEfficiency: 0.25 }
      }
    ],
    militare: [
      {
        name: 'Meccanismi di Difesa Creativi',
        description: 'Torrette con effetti caotici',
        effects: { turretChaosEffect: 0.25 }
      },
      {
        name: 'Combattenti Improvvisati',
        description: 'Truppe imprevedibili, bonus random',
        effects: { randomCombatBonus: 0.3 }
      }
    ],
    magia: [
      {
        name: 'Alterazione Magica',
        description: 'Bestie ottengono effetti unici casuali',
        effects: { beastRandomEffects: 0.25 }
      },
      {
        name: 'Follia Arcana',
        description: 'Magia con effetto potenziato ma instabile',
        effects: { magicPowerBoost: 0.35, magicStability: -0.15 }
      }
    ],
    difesa: [
      {
        name: 'Cupole Anti-Logica',
        description: 'Difesa che confonde attaccanti',
        effects: { attackerConfusion: 0.25 }
      },
      {
        name: 'Proiezioni Illusorie',
        description: 'Difesa basata su immagini false',
        effects: { illusionDefense: 0.2 }
      }
    ],
    specializzazione: [
      {
        name: 'Pensiero Laterale',
        description: 'Sblocca ricerche di più razze',
        effects: { crossRaceResearch: 0.15 }
      },
      {
        name: 'Archivio Vivente',
        description: 'Ricerca che cresce col tempo',
        effects: { timeBasedResearchBonus: 0.02 }
      }
    ]
  },
  mezzelfi: {
    economia: [
      {
        name: 'Equilibrio Naturale',
        description: 'Bilancia la produzione tra risorse',
        effects: { resourceBalance: 0.2 }
      },
      {
        name: 'Logistica Mista',
        description: 'Maggiore efficienza in edifici misti',
        effects: { mixedBuildingEfficiency: 0.25 }
      }
    ],
    militare: [
      {
        name: 'Tecniche Incrociate',
        description: 'Truppe con abilità combinate',
        effects: { hybridTroopBonus: 0.25 }
      },
      {
        name: 'Mobilità Strategica',
        description: 'Bonus in difesa mobile',
        effects: { mobileDefense: 0.2 }
      }
    ],
    magia: [
      {
        name: 'Armonia Bestiale',
        description: 'Bonus alle bestie ibride',
        effects: { hybridBeastBonus: 0.25 }
      },
      {
        name: 'Magia Versatile',
        description: 'Magie intercambiabili e adattive',
        effects: { adaptiveMagic: 0.2 }
      }
    ],
    difesa: [
      {
        name: 'Difesa Flessibile',
        description: 'Bonus sia contro attacchi fisici che magici',
        effects: { physicalDefense: 0.15, magicalDefense: 0.15 }
      },
      {
        name: 'Nebbia d\'Equilibrio',
        description: 'Camuffa l\'esercito',
        effects: { armyCamouflage: 0.2 }
      }
    ],
    specializzazione: [
      {
        name: 'Empatia Razziale',
        description: 'Ottiene piccoli bonus dalle razze vicine',
        effects: { nearbyRaceBonus: 0.1 }
      },
      {
        name: 'Studio Comparativo',
        description: 'Rende più economiche le ricerche già sviluppate da altri',
        effects: { researchCostReduction: 0.2 }
      }
    ]
  },
  mezzorchi: {
    economia: [
      {
        name: 'Predazione Forzata',
        description: 'Aumenta produzione da razzie',
        effects: { raidProduction: 0.3 }
      },
      {
        name: 'Saccheggio Organizzato',
        description: 'Rubi più risorse negli attacchi',
        effects: { lootBonus: 0.25 }
      }
    ],
    militare: [
      {
        name: 'Tattiche di Terrore',
        description: 'Nemici più lenti o con morale ridotto',
        effects: { enemyMoraleReduction: 0.2, enemySpeedReduction: 0.15 }
      },
      {
        name: 'Berserker Furioso',
        description: 'Truppe che aumentano danni se ferite',
        effects: { damageBonusWhenWounded: 0.3 }
      }
    ],
    magia: [
      {
        name: 'Furia Animale',
        description: 'Bestie più aggressive e rapide',
        effects: { beastAggressiveness: 0.25, beastSpeed: 0.2 }
      },
      {
        name: 'Sangue di Drago',
        description: 'Bonus a evocazioni bestiali',
        effects: { beastSummonBonus: 0.3 }
      }
    ],
    difesa: [
      {
        name: 'Totem della Resistenza',
        description: 'Aumenta tenuta delle difese',
        effects: { defenseEndurance: 0.25 }
      },
      {
        name: 'Grido di Guerra',
        description: 'Aumenta difesa e attacco simultaneamente',
        effects: { simultaneousAttackDefense: 0.2 }
      }
    ],
    specializzazione: [
      {
        name: 'Istinto Tribale',
        description: 'Potenzia reazione agli attacchi improvvisi',
        effects: { surpriseAttackResponse: 0.25 }
      },
      {
        name: 'Comando del Capoguerra',
        description: 'Potenzia tutte le truppe guidate da un eroe',
        effects: { heroLeadTroopBonus: 0.3 }
      }
    ]
  }
};

module.exports = researchData;