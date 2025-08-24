// Definizione delle truppe per ogni razza
export const troops = {
  // Umani
  human: {
    name: "Umano",
    units: {
      imperialInfantry: {
        name: "Fanteria Imperiale",
        description: "Unità versatile da prima linea",
        cost: { wood: 50, gold: 100 }
      },
      spearman: {
        name: "Lanciere",
        description: "Specializzato contro cavalleria",
        cost: { wood: 60, gold: 80 }
      },
      imperialArcher: {
        name: "Arciere Imperiale",
        description: "Attacchi a distanza",
        cost: { wood: 75, gold: 150 }
      },
      sunKnight: {
        name: "Cavaliere del Sole",
        description: "Alta difesa, cavalcatura pesante",
        cost: { wood: 100, mineral: 75, gold: 300 }
      },
      fieldBallista: {
        name: "Balista da Campo",
        description: "Arma d'assedio mobile",
        cost: { wood: 150, mineral: 100, gold: 400 }
      },
      warMage: {
        name: "Mago di Guerra",
        description: "Incantatore con attacchi ad area",
        cost: { wood: 100, crystal: 75, gold: 300 }
      }
    }
  },

  // Elfi
  elf: {
    name: "Elfo",
    units: {
      elfSwordsman: {
        name: "Spadaccino Elfico",
        description: "Agile e veloce in corpo a corpo",
        cost: { wood: 50, gold: 100 }
      },
      shadowArcher: {
        name: "Arcere Ombroso",
        description: "Danni elevati a distanza",
        cost: { wood: 75, gold: 150 }
      },
      forestGuardian: {
        name: "Guardiano della Selva",
        description: "Resistente e ben bilanciato",
        cost: { wood: 100, mineral: 50, gold: 250 }
      },
      moonEnchanter: {
        name: "Incantatore della Luna",
        description: "Magia difensiva e di supporto",
        cost: { wood: 100, crystal: 100, gold: 300 }
      },
      elfRanger: {
        name: "Guardaboschi Elfico",
        description: "Combattente a distanza furtivo",
        cost: { wood: 75, gold: 75 }
      },
      dancingBlade: {
        name: "Lama Danzerina",
        description: "Combattente acrobatico d'élite",
        cost: { wood: 120, gold: 100 }
      }
    }
  },

  // Nani
  dwarf: {
    name: "Nano",
    units: {
      armoredInfantry: {
        name: "Fante Corazzato",
        description: "Unità resistente a bassa mobilità",
        cost: { wood: 75, mineral: 100, gold: 200 }
      },
      crossbowman: {
        name: "Balestriere",
        description: "Arma a distanza lenta ma potente",
        cost: { wood: 100, mineral: 75, gold: 150 }
      },
      assaultHammer: {
        name: "Martellatore da Assalto",
        description: "Efficace contro strutture",
        cost: { wood: 100, mineral: 150, gold: 300 }
      },
      dwarfGrenadier: {
        name: "Granatiere Nano",
        description: "Attacchi esplosivi",
        cost: { wood: 150, mineral: 100, gold: 300 }
      },
      battleEngineer: {
        name: "Ing. da Battaglia",
        description: "Supporto tecnico e riparazioni",
        cost: { wood: 120, mineral: 100, gold: 250 }
      },
      rockShield: {
        name: "Scudo della Roccia",
        description: "Unità difensiva d'élite",
        cost: { wood: 200, mineral: 150, gold: 400 }
      }
    }
  },

  // Halfling
  halfling: {
    name: "Halfling",
    units: {
      halflingScout: {
        name: "Scout Halfling",
        description: "Ottimo per esplorazione e raid",
        cost: { wood: 40, gold: 100 }
      },
      stealthBlade: {
        name: "Lama Furtiva",
        description: "Assaltatore nascosto",
        cost: { wood: 60, gold: 150 }
      },
      nimbleArcher: {
        name: "Arciere Agile",
        description: "Velocità e precisione",
        cost: { wood: 75, gold: 100 }
      },
      warAcrobat: {
        name: "Acrobata da Guerra",
        description: "Combattente imprevedibile",
        cost: { wood: 100, gold: 100 }
      },
      saboteur: {
        name: "Sabotatore",
        description: "Distrugge edifici nemici",
        cost: { wood: 120, crystal: 75, gold: 250 }
      },
      raidCommander: {
        name: "Comandante di Incursione",
        description: "Guida truppe in attacchi rapidi",
        cost: { wood: 150, gold: 100 }
      }
    }
  },

  // Gnomi
  gnome: {
    name: "Gnomo",
    units: {
      technoInfantry: {
        name: "Tecnofante",
        description: "Unità base armata con gadget",
        cost: { wood: 50, mineral: 75, gold: 100 }
      },
      explosiveShooter: {
        name: "Tiratore Esplosivo",
        description: "Usa bombe e proiettili magici",
        cost: { wood: 120, mineral: 100, gold: 300 }
      },
      warMechanist: {
        name: "Meccanista da Guerra",
        description: "Supporta le truppe con dispositivi",
        cost: { wood: 100, crystal: 75, gold: 200 }
      },
      gnomeTactician: {
        name: "Tattico Gnomo",
        description: "Esperto in manovre e trappole",
        cost: { wood: 120, gold: 100 }
      },
      fieldInventor: {
        name: "Inventore da Campo",
        description: "Fornisce bonus alle unità vicine",
        cost: { wood: 150, mineral: 100, gold: 250 }
      },
      gnomeSniper: {
        name: "Tiratore d'Elite Gnomesco",
        description: "Alta precisione a lunga distanza",
        cost: { wood: 100, mineral: 50, gold: 200 }
      }
    }
  },

  // Mezzelfi
  halfElf: {
    name: "Mezzelfo",
    units: {
      harmonicInfantry: {
        name: "Fanteria Armonica",
        description: "Ben bilanciata, versatile",
        cost: { wood: 75, gold: 100 }
      },
      mysticSwordsman: {
        name: "Spadaccino Mistico",
        description: "Usa magia per potenziare i colpi",
        cost: { wood: 100, crystal: 50, gold: 200 }
      },
      enchantedArcher: {
        name: "Arciere Incantato",
        description: "Frecce magiche",
        cost: { wood: 100, crystal: 75, gold: 200 }
      },
      snowDuelist: {
        name: "Duelista della Neve",
        description: "Agile e preciso",
        cost: { wood: 100, gold: 100 }
      },
      warriorPriest: {
        name: "Sacerdote Guerriero",
        description: "Cura e colpisce",
        cost: { wood: 120, crystal: 100, gold: 300 }
      },
      warSummoner: {
        name: "Evocatore da Guerra",
        description: "Supporto con magie d'area",
        cost: { wood: 150, crystal: 150, gold: 400 }
      }
    }
  },

  // Mezzorchi
  halfOrc: {
    name: "Mezzorco",
    units: {
      battleBrute: {
        name: "Bruto da Battaglia",
        description: "Truppa d'assalto aggressiva",
        cost: { wood: 75, gold: 100 }
      },
      chainedWarrior: {
        name: "Guerriero Incatenato",
        description: "Forza estrema, bassa difesa",
        cost: { wood: 100, mineral: 50, gold: 200 }
      },
      orcishFury: {
        name: "Furia Mezzorchesca",
        description: "Unità kamikaze a danno elevato",
        cost: { wood: 120, mineral: 75, gold: 250 }
      },
      wildRider: {
        name: "Cavaliere Selvaggio",
        description: "Unità da carica devastante",
        cost: { wood: 200, mineral: 100, gold: 400 }
      },
      siegeFlayer: {
        name: "Scorticatore d'Assedio",
        description: "Distrugge edifici e mura",
        cost: { wood: 150, mineral: 100, gold: 300 }
      },
      warChampion: {
        name: "Campione di Guerra",
        description: "Leader brutale da prima linea",
        cost: { wood: 250, mineral: 150, gold: 500 }
      }
    }
  }
};