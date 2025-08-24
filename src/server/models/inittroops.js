const { Troop } = require('./Troop');
const { Race } = require('./Race');

const initializeTroops = async () => {
  // Ottieni tutte le razze dal database
  const races = await Race.findAll();

  const troopTemplates = {
    umani: [
      {
        name: 'Soldato di Fanteria',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, ferro: 50 },
          tempo: 300
        },
        statistiche: {
          attacco: 10,
          difesa: 8,
          velocita: 5,
          carico: 20
        }
      },
      {
        name: 'Arciere',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 120, legno: 60 },
          tempo: 360
        },
        statistiche: {
          attacco: 12,
          difesa: 5,
          velocita: 6,
          carico: 15
        }
      },
      {
        name: 'Cavaliere',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 200, ferro: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 15,
          difesa: 12,
          velocita: 8,
          carico: 30
        }
      }
    ],
    elfi: [
      {
        name: 'Guardiano del Bosco',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 110, legno: 60 },
          tempo: 330
        },
        statistiche: {
          attacco: 9,
          difesa: 7,
          velocita: 6,
          carico: 18
        },
        abilitaSpeciali: ['Mimetismo Naturale']
      },
      {
        name: 'Arciere Elfico',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 130, legno: 80 },
          tempo: 390
        },
        statistiche: {
          attacco: 14,
          difesa: 4,
          velocita: 7,
          carico: 15
        },
        abilitaSpeciali: ['Precisione Letale']
      }
    ],
    nani: [
      {
        name: 'Guerriero Nano',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 120, ferro: 70 },
          tempo: 360
        },
        statistiche: {
          attacco: 11,
          difesa: 10,
          velocita: 4,
          carico: 25
        },
        abilitaSpeciali: ['Resistenza alla Magia']
      },
      {
        name: 'Artigliere Nano',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 250, ferro: 150 },
          tempo: 600
        },
        statistiche: {
          attacco: 18,
          difesa: 8,
          velocita: 3,
          carico: 40
        }
      }
    ],
    halfling: [
      {
        name: 'Esploratore Halfling',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 90, legno: 40 },
          tempo: 270
        },
        statistiche: {
          attacco: 7,
          difesa: 6,
          velocita: 7,
          carico: 15
        },
        abilitaSpeciali: ['Furtività']
      },
      {
        name: 'Fromboliere',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 100, legno: 50 },
          tempo: 300
        },
        statistiche: {
          attacco: 9,
          difesa: 4,
          velocita: 8,
          carico: 12
        }
      }
    ],
    gnomi: [
      {
        name: 'Tecnico Gnomo',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 110, ferro: 60 },
          tempo: 330
        },
        statistiche: {
          attacco: 8,
          difesa: 7,
          velocita: 5,
          carico: 20
        },
        abilitaSpeciali: ['Riparazione Rapida']
      },
      {
        name: 'Artificiere',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 200, ferro: 120 },
          tempo: 480
        },
        statistiche: {
          attacco: 16,
          difesa: 6,
          velocita: 4,
          carico: 35
        },
        abilitaSpeciali: ['Esplosione Controllata']
      }
    ],
    mezzelfi: [
      {
        name: 'Sentinella Mezzelfica',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 105, ferro: 55 },
          tempo: 315
        },
        statistiche: {
          attacco: 10,
          difesa: 8,
          velocita: 6,
          carico: 20
        },
        abilitaSpeciali: ['Versatilità']
      },
      {
        name: 'Ranger Mezzelfo',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 125, legno: 70 },
          tempo: 375
        },
        statistiche: {
          attacco: 13,
          difesa: 5,
          velocita: 7,
          carico: 15
        }
      }
    ],
    mezzorchi: [
      {
        name: 'Berserker Mezzorco',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 130, ferro: 80 },
          tempo: 390
        },
        statistiche: {
          attacco: 14,
          difesa: 9,
          velocita: 5,
          carico: 25
        },
        abilitaSpeciali: ['Furia da Battaglia']
      },
      {
        name: 'Devastatore',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 220, ferro: 140 },
          tempo: 540
        },
        statistiche: {
          attacco: 20,
          difesa: 7,
          velocita: 4,
          carico: 45
        }
      }
    ]
  };

  // Inizializza le truppe per ogni razza
  for (const race of races) {
    const troopList = troopTemplates[race.name];
    if (troopList) {
      for (const troopData of troopList) {
        await Troop.findOrCreate({
          where: {
            name: troopData.name,
            raceId: race.id
          },
          defaults: {
            ...troopData,
            raceId: race.id
          }
        });
      }
    }
  }

  console.log('Inizializzazione delle truppe completata');
};

module.exports = { initializeTroops };