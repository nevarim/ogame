import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Troop = sequelize.define('Troop', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'races',
      key: 'id'
    }
  },
  tipo: {
    type: DataTypes.ENUM('fanteria', 'arcieri', 'cavalleria', 'assedio', 'volante', 'magico'),
    allowNull: false
  },
  costo: {
    type: DataTypes.JSON,
    defaultValue: {
      risorse: {},
      tempo: 0
    }
  },
  statistiche: {
    type: DataTypes.JSON,
    defaultValue: {
      attacco: 0,
      difesa: 0,
      velocita: 0,
      carico: 0
    }
  },
  abilita_speciali: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  requisiti_ricerca: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  requisiti_edifici: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  tempo_addestramento: {
    type: DataTypes.INTEGER,
    defaultValue: 60,
    comment: 'Tempo di addestramento in secondi'
  }
}, {
  tableName: 'troops',
  timestamps: false
});

// Definizione delle relazioni
// Associate method moved to end of file

// Funzione per inizializzare le truppe nel database
Troop.initializeTroops = async () => {
  const troopTypes = {
    // Truppe delle razze giocabili
    umani: [
      {
        name: 'Fanteria Imperiale',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 50 },
          tempo: 300
        },
        statistiche: {
          attacco: 6,
          difesa: 5,
          velocita: 4,
          carico: 10
        }
      },
      {
        name: 'Lanciere',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 80, legno: 60 },
          tempo: 320
        },
        statistiche: {
          attacco: 5,
          difesa: 6,
          velocita: 3,
          carico: 8
        },
        abilitaSpeciali: ['bonus_vs_cavalleria']
      },
      {
        name: 'Arciere Imperiale',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 150, legno: 75 },
          tempo: 360
        },
        statistiche: {
          attacco: 7,
          difesa: 3,
          velocita: 4,
          carico: 6
        }
      },
      {
        name: 'Cavaliere del Sole',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 300, legno: 100, minerale: 75 },
          tempo: 480
        },
        statistiche: {
          attacco: 8,
          difesa: 8,
          velocita: 7,
          carico: 12
        }
      },
      {
        name: 'Balista da Campo',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 400, legno: 150, minerale: 100 },
          tempo: 600
        },
        statistiche: {
          attacco: 12,
          difesa: 4,
          velocita: 2,
          carico: 4
        },
        abilitaSpeciali: ['danno_area']
      },
      {
        name: 'Mago di Guerra',
        tipo: 'magico',
        costo: {
          risorse: { oro: 300, legno: 100, cristalli: 75 },
          tempo: 540
        },
        statistiche: {
          attacco: 10,
          difesa: 5,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['attacco_magico']
      },
      {
        name: 'Alabardiere Imperiale',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 120, legno: 80 },
          tempo: 350
        },
        statistiche: {
          attacco: 7,
          difesa: 7,
          velocita: 3,
          carico: 9
        },
        abilitaSpeciali: ['formazione_difensiva']
      },
      {
        name: 'Balestriere Pesante',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 180, legno: 90, minerale: 40 },
          tempo: 380
        },
        statistiche: {
          attacco: 9,
          difesa: 4,
          velocita: 3,
          carico: 5
        },
        abilitaSpeciali: ['perforazione_armatura']
      },
      {
        name: 'Cavaliere Templare',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 350, legno: 120, minerale: 100 },
          tempo: 500
        },
        statistiche: {
          attacco: 10,
          difesa: 9,
          velocita: 6,
          carico: 11
        },
        abilitaSpeciali: ['aura_sacra']
      },
      {
        name: 'Catapulta Imperiale',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 450, legno: 200, minerale: 120 },
          tempo: 620
        },
        statistiche: {
          attacco: 14,
          difesa: 3,
          velocita: 2,
          carico: 3
        },
        abilitaSpeciali: ['bombardamento_massiccio']
      },
      {
        name: 'Cavaliere Pegaso',
        tipo: 'volante',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 100 },
          tempo: 550
        },
        statistiche: {
          attacco: 9,
          difesa: 7,
          velocita: 9,
          carico: 8
        },
        abilitaSpeciali: ['attacco_aereo']
      },
      {
        name: 'Inquisitore',
        tipo: 'magico',
        costo: {
          risorse: { oro: 350, legno: 100, cristalli: 120 },
          tempo: 560
        },
        statistiche: {
          attacco: 11,
          difesa: 6,
          velocita: 4,
          carico: 5
        },
        abilitaSpeciali: ['purificazione', 'resistenza_magia']
      },
      {
        name: 'Guardiano Reale',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 120, minerale: 80 },
          tempo: 420
        },
        statistiche: {
          attacco: 8,
          difesa: 10,
          velocita: 4,
          carico: 9
        },
        abilitaSpeciali: ['scudo_imperiale']
      },
      {
        name: 'Artigliere',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 200, legno: 100, minerale: 60 },
          tempo: 400
        },
        statistiche: {
          attacco: 8,
          difesa: 5,
          velocita: 3,
          carico: 7
        },
        abilitaSpeciali: ['tiro_multiplo']
      },
      {
        name: 'Paladino',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 450, legno: 180, minerale: 150, cristalli: 50 },
          tempo: 600
        },
        statistiche: {
          attacco: 11,
          difesa: 11,
          velocita: 6,
          carico: 10
        },
        abilitaSpeciali: ['benedizione_divina', 'leadership']
      },
      {
        name: 'Arcimago Imperiale',
        tipo: 'magico',
        costo: {
          risorse: { oro: 500, legno: 150, cristalli: 200 },
          tempo: 650
        },
        statistiche: {
          attacco: 13,
          difesa: 7,
          velocita: 3,
          carico: 5
        },
        abilitaSpeciali: ['tempesta_arcana', 'potenziamento_alleati']
      }
    ],
    elfi: [
      {
        name: 'Spadaccino Elfico',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 50 },
          tempo: 300
        },
        statistiche: {
          attacco: 6,
          difesa: 4,
          velocita: 5,
          carico: 8
        }
      },
      {
        name: 'Arcere Ombroso',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 150, legno: 75 },
          tempo: 360
        },
        statistiche: {
          attacco: 9,
          difesa: 3,
          velocita: 4,
          carico: 6
        },
        abilitaSpeciali: ['precisione_letale']
      },
      {
        name: 'Guardiano della Selva',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 100, minerale: 50 },
          tempo: 420
        },
        statistiche: {
          attacco: 7,
          difesa: 7,
          velocita: 4,
          carico: 10
        }
      },
      {
        name: 'Incantatore della Luna',
        tipo: 'magico',
        costo: {
          risorse: { oro: 300, legno: 100, cristalli: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 6,
          difesa: 8,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['aura_protettiva']
      },
      {
        name: 'Guardaboschi Elfico',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 75, legno: 75 },
          tempo: 330
        },
        statistiche: {
          attacco: 7,
          difesa: 4,
          velocita: 6,
          carico: 8
        },
        abilitaSpeciali: ['mimetismo']
      },
      {
        name: 'Lama Danzerina',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 120 },
          tempo: 390
        },
        statistiche: {
          attacco: 8,
          difesa: 5,
          velocita: 7,
          carico: 7
        },
        abilitaSpeciali: ['schivata_acrobatica']
      },
      {
        name: 'Cavaliere Silvano',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 50 },
          tempo: 450
        },
        statistiche: {
          attacco: 9,
          difesa: 6,
          velocita: 8,
          carico: 10
        },
        abilitaSpeciali: ['carica_silvana']
      },
      {
        name: 'Tiratore Scelto',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 200, legno: 100, cristalli: 50 },
          tempo: 400
        },
        statistiche: {
          attacco: 10,
          difesa: 3,
          velocita: 4,
          carico: 5
        },
        abilitaSpeciali: ['colpo_mortale']
      },
      {
        name: 'Druido della Natura',
        tipo: 'magico',
        costo: {
          risorse: { oro: 350, legno: 120, cristalli: 150 },
          tempo: 520
        },
        statistiche: {
          attacco: 8,
          difesa: 7,
          velocita: 4,
          carico: 7
        },
        abilitaSpeciali: ['controllo_natura', 'guarigione']
      },
      {
        name: 'Sentinella Alata',
        tipo: 'volante',
        costo: {
          risorse: { oro: 400, legno: 180, cristalli: 100 },
          tempo: 540
        },
        statistiche: {
          attacco: 8,
          difesa: 6,
          velocita: 9,
          carico: 7
        },
        abilitaSpeciali: ['ricognizione_aerea']
      },
      {
        name: 'Balista Silvana',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 450, legno: 250, minerale: 100 },
          tempo: 600
        },
        statistiche: {
          attacco: 13,
          difesa: 4,
          velocita: 2,
          carico: 4
        },
        abilitaSpeciali: ['proiettili_perforanti']
      },
      {
        name: 'Maestro delle Lame',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 150, cristalli: 80 },
          tempo: 480
        },
        statistiche: {
          attacco: 11,
          difesa: 7,
          velocita: 6,
          carico: 8
        },
        abilitaSpeciali: ['danza_delle_lame', 'riflessi_fulminei']
      },
      {
        name: 'Evocatore Silvano',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 200 },
          tempo: 580
        },
        statistiche: {
          attacco: 9,
          difesa: 6,
          velocita: 3,
          carico: 5
        },
        abilitaSpeciali: ['evocazione_spiriti', 'controllo_elementale']
      },
      {
        name: 'Campione Elfico',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 500, legno: 200, cristalli: 150 },
          tempo: 640
        },
        statistiche: {
          attacco: 12,
          difesa: 9,
          velocita: 7,
          carico: 9
        },
        abilitaSpeciali: ['maestria_combattimento', 'ispirazione']
      },
      {
        name: 'Arcimago Silvano',
        tipo: 'magico',
        costo: {
          risorse: { oro: 550, legno: 180, cristalli: 250 },
          tempo: 660
        },
        statistiche: {
          attacco: 12,
          difesa: 8,
          velocita: 4,
          carico: 6
        },
        abilitaSpeciali: ['tempesta_naturale', 'benedizione_antica']
      },
      {
        name: 'Cavaliere del Vento',
        tipo: 'volante',
        costo: {
          risorse: { oro: 450, legno: 200, cristalli: 180 },
          tempo: 620
        },
        statistiche: {
          attacco: 10,
          difesa: 7,
          velocita: 10,
          carico: 8
        },
        abilitaSpeciali: ['controllo_venti', 'attacco_rapido']
      }
    ],
    nani: [
      {
        name: 'Fante Corazzato',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 200, legno: 75, minerale: 100 },
          tempo: 360
        },
        statistiche: {
          attacco: 6,
          difesa: 9,
          velocita: 3,
          carico: 12
        }
      },
      {
        name: 'Balestriere',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 150, legno: 100, minerale: 75 },
          tempo: 390
        },
        statistiche: {
          attacco: 8,
          difesa: 4,
          velocita: 3,
          carico: 7
        },
        abilitaSpeciali: ['perforazione']
      },
      {
        name: 'Martellatore da Assalto',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 100, minerale: 150 },
          tempo: 450
        },
        statistiche: {
          attacco: 9,
          difesa: 7,
          velocita: 3,
          carico: 9
        },
        abilitaSpeciali: ['demolizione']
      },
      {
        name: 'Granatiere Nano',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 10,
          difesa: 5,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['esplosione']
      },
      {
        name: 'Ing. da Battaglia',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 120, minerale: 100 },
          tempo: 420
        },
        statistiche: {
          attacco: 4,
          difesa: 6,
          velocita: 3,
          carico: 10
        },
        abilitaSpeciali: ['riparazione']
      },
      {
        name: 'Scudo della Roccia',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 200, minerale: 150 },
          tempo: 540
        },
        statistiche: {
          attacco: 5,
          difesa: 12,
          velocita: 2,
          carico: 8
        },
        abilitaSpeciali: ['muro_vivente']
      },
      {
        name: 'Artigliere Pesante',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 350, legno: 150, minerale: 200 },
          tempo: 510
        },
        statistiche: {
          attacco: 11,
          difesa: 5,
          velocita: 2,
          carico: 6
        },
        abilitaSpeciali: ['fuoco_concentrato']
      },
      {
        name: 'Tecnico Esplosivista',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 400, legno: 180, minerale: 250 },
          tempo: 570
        },
        statistiche: {
          attacco: 13,
          difesa: 4,
          velocita: 3,
          carico: 5
        },
        abilitaSpeciali: ['mine_avanzate', 'detonazione_controllata']
      },
      {
        name: 'Corazziere a Vapore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 450, legno: 150, minerale: 300 },
          tempo: 600
        },
        statistiche: {
          attacco: 8,
          difesa: 11,
          velocita: 4,
          carico: 15
        },
        abilitaSpeciali: ['armatura_potenziata', 'spinta_vapore']
      },
      {
        name: 'Mortaio Nanico',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 500, legno: 200, minerale: 250 },
          tempo: 630
        },
        statistiche: {
          attacco: 15,
          difesa: 3,
          velocita: 2,
          carico: 4
        },
        abilitaSpeciali: ['bombardamento_parabolico']
      },
      {
        name: 'Meccanico da Campo',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 200 },
          tempo: 480
        },
        statistiche: {
          attacco: 5,
          difesa: 8,
          velocita: 3,
          carico: 12
        },
        abilitaSpeciali: ['riparazione_avanzata', 'potenziamento_meccanico']
      },
      {
        name: 'Girocottero da Guerra',
        tipo: 'volante',
        costo: {
          risorse: { oro: 600, legno: 250, minerale: 350 },
          tempo: 660
        },
        statistiche: {
          attacco: 9,
          difesa: 7,
          velocita: 8,
          carico: 10
        },
        abilitaSpeciali: ['bombardamento_aereo', 'ricognizione_meccanica']
      },
      {
        name: 'Guardiano Runico',
        tipo: 'magico',
        costo: {
          risorse: { oro: 450, legno: 200, minerale: 250, cristalli: 100 },
          tempo: 600
        },
        statistiche: {
          attacco: 8,
          difesa: 10,
          velocita: 3,
          carico: 8
        },
        abilitaSpeciali: ['protezione_runica', 'contrattacco_magico']
      },
      {
        name: 'Mastro Artigliere',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 500, legno: 200, minerale: 300 },
          tempo: 620
        },
        statistiche: {
          attacco: 12,
          difesa: 6,
          velocita: 3,
          carico: 7
        },
        abilitaSpeciali: ['tiro_multiplo', 'precisione_letale']
      },
      {
        name: 'Golem di Guerra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 700, legno: 300, minerale: 400 },
          tempo: 720
        },
        statistiche: {
          attacco: 11,
          difesa: 14,
          velocita: 2,
          carico: 20
        },
        abilitaSpeciali: ['corazza_impenetrabile', 'pugno_devastante']
      },
      {
        name: 'Maestro Tecnologo',
        tipo: 'magico',
        costo: {
          risorse: { oro: 600, legno: 250, minerale: 300, cristalli: 150 },
          tempo: 680
        },
        statistiche: {
          attacco: 10,
          difesa: 9,
          velocita: 3,
          carico: 9
        },
        abilitaSpeciali: ['potenziamento_tecnologico', 'controllo_automi']
      }
    ],
    halfling: [
      {
        name: 'Scout Halfling',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 40 },
          tempo: 240
        },
        statistiche: {
          attacco: 4,
          difesa: 3,
          velocita: 7,
          carico: 6
        },
        abilitaSpeciali: ['furtivita']
      },
      {
        name: 'Lama Furtiva',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 150, legno: 60 },
          tempo: 300
        },
        statistiche: {
          attacco: 7,
          difesa: 4,
          velocita: 6,
          carico: 5
        },
        abilitaSpeciali: ['colpo_critico']
      },
      {
        name: 'Arciere Agile',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 100, legno: 75 },
          tempo: 330
        },
        statistiche: {
          attacco: 6,
          difesa: 3,
          velocita: 6,
          carico: 5
        },
        abilitaSpeciali: ['tiro_rapido']
      },
      {
        name: 'Acrobata da Guerra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 100 },
          tempo: 360
        },
        statistiche: {
          attacco: 6,
          difesa: 5,
          velocita: 8,
          carico: 6
        },
        abilitaSpeciali: ['evasione']
      },
      {
        name: 'Sabotatore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 120, cristalli: 75 },
          tempo: 420
        },
        statistiche: {
          attacco: 8,
          difesa: 4,
          velocita: 5,
          carico: 7
        },
        abilitaSpeciali: ['sabotaggio']
      },
      {
        name: 'Comandante di Incursione',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 150 },
          tempo: 480
        },
        statistiche: {
          attacco: 7,
          difesa: 6,
          velocita: 6,
          carico: 8
        },
        abilitaSpeciali: ['comando_tattico']
      },
      {
        name: 'Lanciatore di Coltelli',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 180, legno: 80 },
          tempo: 350
        },
        statistiche: {
          attacco: 8,
          difesa: 3,
          velocita: 7,
          carico: 4
        },
        abilitaSpeciali: ['lancio_multiplo', 'veleno']
      },
      {
        name: 'Esploratore Aereo',
        tipo: 'volante',
        costo: {
          risorse: { oro: 300, legno: 150, cristalli: 80 },
          tempo: 450
        },
        statistiche: {
          attacco: 5,
          difesa: 4,
          velocita: 9,
          carico: 6
        },
        abilitaSpeciali: ['ricognizione_avanzata', 'elusione']
      },
      {
        name: 'Illusionista da Campo',
        tipo: 'magico',
        costo: {
          risorse: { oro: 250, legno: 100, cristalli: 120 },
          tempo: 480
        },
        statistiche: {
          attacco: 6,
          difesa: 5,
          velocita: 5,
          carico: 5
        },
        abilitaSpeciali: ['illusione', 'confusione']
      },
      {
        name: 'Maestro del Veleno',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 280, legno: 120, cristalli: 100 },
          tempo: 460
        },
        statistiche: {
          attacco: 9,
          difesa: 4,
          velocita: 6,
          carico: 5
        },
        abilitaSpeciali: ['veleno_letale', 'resistenza_veleni']
      },
      {
        name: 'Artificiere Furtivo',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 350, legno: 180, minerale: 120 },
          tempo: 520
        },
        statistiche: {
          attacco: 11,
          difesa: 3,
          velocita: 4,
          carico: 6
        },
        abilitaSpeciali: ['demolizione_silenziosa', 'trappole_esplosive']
      },
      {
        name: 'Ninja Halfling',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 100 },
          tempo: 540
        },
        statistiche: {
          attacco: 10,
          difesa: 5,
          velocita: 8,
          carico: 4
        },
        abilitaSpeciali: ['assassinio', 'invisibilita']
      },
      {
        name: 'Cavaliere su Lupo',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 450, legno: 200, minerale: 100 },
          tempo: 580
        },
        statistiche: {
          attacco: 9,
          difesa: 6,
          velocita: 9,
          carico: 8
        },
        abilitaSpeciali: ['attacco_rapido', 'ululato_terrificante']
      },
      {
        name: 'Maestro delle Ombre',
        tipo: 'magico',
        costo: {
          risorse: { oro: 500, legno: 180, cristalli: 200 },
          tempo: 600
        },
        statistiche: {
          attacco: 8,
          difesa: 7,
          velocita: 6,
          carico: 5
        },
        abilitaSpeciali: ['controllo_ombre', 'occultamento_massa']
      },
      {
        name: 'Cecchino Elite',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 400, legno: 220, minerale: 80 },
          tempo: 560
        },
        statistiche: {
          attacco: 12,
          difesa: 4,
          velocita: 5,
          carico: 4
        },
        abilitaSpeciali: ['colpo_preciso', 'mimetizzazione_avanzata']
      },
      {
        name: 'Maestro Stratega',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 600, legno: 250, cristalli: 150 },
          tempo: 640
        },
        statistiche: {
          attacco: 9,
          difesa: 8,
          velocita: 7,
          carico: 7
        },
        abilitaSpeciali: ['tattica_avanzata', 'ispirazione_guerriera']
      }
    ],
    gnomi: [
      {
        name: 'Tecnofante',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 50, minerale: 75 },
          tempo: 330
        },
        statistiche: {
          attacco: 5,
          difesa: 5,
          velocita: 4,
          carico: 8
        },
        abilitaSpeciali: ['gadget_difensivo']
      },
      {
        name: 'Tiratore Esplosivo',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 300, legno: 120, minerale: 100 },
          tempo: 450
        },
        statistiche: {
          attacco: 9,
          difesa: 4,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['proiettili_esplosivi']
      },
      {
        name: 'Meccanista da Guerra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 200, legno: 100, cristalli: 75 },
          tempo: 390
        },
        statistiche: {
          attacco: 6,
          difesa: 7,
          velocita: 4,
          carico: 9
        },
        abilitaSpeciali: ['potenziamento_alleati']
      },
      {
        name: 'Tattico Gnomo',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 120 },
          tempo: 360
        },
        statistiche: {
          attacco: 5,
          difesa: 6,
          velocita: 5,
          carico: 7
        },
        abilitaSpeciali: ['trappole_tattiche']
      },
      {
        name: 'Inventore da Campo',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 150, minerale: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 4,
          difesa: 7,
          velocita: 4,
          carico: 10
        },
        abilitaSpeciali: ['bonus_tecnologico']
      },
      {
        name: 'Tiratore d\'Elite Gnomesco',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 200, legno: 100, minerale: 50 },
          tempo: 420
        },
        statistiche: {
          attacco: 8,
          difesa: 4,
          velocita: 4,
          carico: 6
        },
        abilitaSpeciali: ['precisione_estrema']
      },
      {
        name: 'Pilota di Mech',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 200, minerale: 250 },
          tempo: 540
        },
        statistiche: {
          attacco: 10,
          difesa: 9,
          velocita: 5,
          carico: 12
        },
        abilitaSpeciali: ['armatura_meccanizzata', 'sovraccarico_energetico']
      },
      {
        name: 'Artigliere Tesla',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 350, legno: 150, minerale: 200 },
          tempo: 500
        },
        statistiche: {
          attacco: 11,
          difesa: 4,
          velocita: 3,
          carico: 5
        },
        abilitaSpeciali: ['scarica_elettrica', 'paralisi']
      },
      {
        name: 'Tecnologo Quantico',
        tipo: 'magico',
        costo: {
          risorse: { oro: 450, legno: 180, cristalli: 200 },
          tempo: 580
        },
        statistiche: {
          attacco: 8,
          difesa: 6,
          velocita: 4,
          carico: 7
        },
        abilitaSpeciali: ['manipolazione_quantica', 'campo_energetico']
      },
      {
        name: 'Girocottero da Combattimento',
        tipo: 'volante',
        costo: {
          risorse: { oro: 500, legno: 250, minerale: 300 },
          tempo: 620
        },
        statistiche: {
          attacco: 9,
          difesa: 5,
          velocita: 8,
          carico: 8
        },
        abilitaSpeciali: ['bombardamento_di_precisione', 'ricognizione_avanzata']
      },
      {
        name: 'Ingegnere Robotico',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 180 },
          tempo: 480
        },
        statistiche: {
          attacco: 6,
          difesa: 8,
          velocita: 4,
          carico: 11
        },
        abilitaSpeciali: ['riparazione_automatizzata', 'controllo_droni']
      },
      {
        name: 'Cannone a Vapore',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 600, legno: 300, minerale: 350 },
          tempo: 660
        },
        statistiche: {
          attacco: 14,
          difesa: 4,
          velocita: 2,
          carico: 5
        },
        abilitaSpeciali: ['colpo_pressurizzato', 'surriscaldamento']
      },
      {
        name: 'Alchimista Tecnologico',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 180, cristalli: 250 },
          tempo: 560
        },
        statistiche: {
          attacco: 7,
          difesa: 7,
          velocita: 4,
          carico: 8
        },
        abilitaSpeciali: ['trasmutazione_tecnologica', 'potenziamento_elementale']
      },
      {
        name: 'Esperto di Esplosivi',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 450, legno: 220, minerale: 280 },
          tempo: 600
        },
        statistiche: {
          attacco: 12,
          difesa: 3,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['detonazione_controllata', 'mine_intelligenti']
      },
      {
        name: 'Maestro Artificiere',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 550, legno: 250, minerale: 300, cristalli: 100 },
          tempo: 640
        },
        statistiche: {
          attacco: 9,
          difesa: 8,
          velocita: 5,
          carico: 9
        },
        abilitaSpeciali: ['armi_sperimentali', 'campo_di_forza']
      },
      {
        name: 'Arcimago Tecnologico',
        tipo: 'magico',
        costo: {
          risorse: { oro: 650, legno: 200, minerale: 200, cristalli: 300 },
          tempo: 680
        },
        statistiche: {
          attacco: 11,
          difesa: 7,
          velocita: 4,
          carico: 7
        },
        abilitaSpeciali: ['fusione_tecnomagica', 'sovraccarico_arcano']
      }
    ],
    mezzelfi: [
      {
        name: 'Fanteria Armonica',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 75 },
          tempo: 330
        },
        statistiche: {
          attacco: 6,
          difesa: 6,
          velocita: 5,
          carico: 8
        },
        abilitaSpeciali: ['adattabilita']
      },
      {
        name: 'Spadaccino Mistico',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 200, legno: 100, cristalli: 50 },
          tempo: 390
        },
        statistiche: {
          attacco: 8,
          difesa: 5,
          velocita: 5,
          carico: 7
        },
        abilitaSpeciali: ['lama_incantata']
      },
      {
        name: 'Arciere Incantato',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 200, legno: 100, cristalli: 75 },
          tempo: 420
        },
        statistiche: {
          attacco: 7,
          difesa: 4,
          velocita: 5,
          carico: 6
        },
        abilitaSpeciali: ['frecce_magiche']
      },
      {
        name: 'Duelista della Neve',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 100 },
          tempo: 360
        },
        statistiche: {
          attacco: 7,
          difesa: 5,
          velocita: 6,
          carico: 7
        },
        abilitaSpeciali: ['duello_esperto']
      },
      {
        name: 'Sacerdote Guerriero',
        tipo: 'magico',
        costo: {
          risorse: { oro: 300, legno: 120, cristalli: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 6,
          difesa: 7,
          velocita: 4,
          carico: 8
        },
        abilitaSpeciali: ['guarigione', 'attacco_sacro']
      },
      {
        name: 'Evocatore da Guerra',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 150 },
          tempo: 540
        },
        statistiche: {
          attacco: 9,
          difesa: 5,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['evocazione', 'magia_area']
      },
      {
        name: 'Cavaliere Mistico',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 350, legno: 150, minerale: 100, cristalli: 50 },
          tempo: 500
        },
        statistiche: {
          attacco: 9,
          difesa: 7,
          velocita: 7,
          carico: 10
        },
        abilitaSpeciali: ['carica_incantata', 'aura_mistica']
      },
      {
        name: 'Tiratore Runico',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 250, legno: 120, cristalli: 100 },
          tempo: 450
        },
        statistiche: {
          attacco: 10,
          difesa: 4,
          velocita: 4,
          carico: 6
        },
        abilitaSpeciali: ['frecce_runiche', 'marchio_arcano']
      },
      {
        name: 'Elementalista di Battaglia',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 200 },
          tempo: 560
        },
        statistiche: {
          attacco: 11,
          difesa: 6,
          velocita: 4,
          carico: 7
        },
        abilitaSpeciali: ['controllo_elementale', 'tempesta_elementale']
      },
      {
        name: 'Cavaliere del Crepuscolo',
        tipo: 'volante',
        costo: {
          risorse: { oro: 450, legno: 200, cristalli: 150 },
          tempo: 580
        },
        statistiche: {
          attacco: 8,
          difesa: 7,
          velocita: 8,
          carico: 9
        },
        abilitaSpeciali: ['volo_mistico', 'assalto_aereo']
      },
      {
        name: 'Guardiano delle Rune',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 100, cristalli: 100 },
          tempo: 520
        },
        statistiche: {
          attacco: 7,
          difesa: 9,
          velocita: 4,
          carico: 8
        },
        abilitaSpeciali: ['protezione_runica', 'contrattacco_magico']
      },
      {
        name: 'Artigliere Arcano',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 500, legno: 250, minerale: 150, cristalli: 100 },
          tempo: 600
        },
        statistiche: {
          attacco: 13,
          difesa: 5,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['proiettili_incantati', 'bombardamento_magico']
      },
      {
        name: 'Maestro delle Due Vie',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 450, legno: 200, minerale: 150, cristalli: 150 },
          tempo: 620
        },
        statistiche: {
          attacco: 10,
          difesa: 8,
          velocita: 5,
          carico: 8
        },
        abilitaSpeciali: ['armonia_perfetta', 'colpo_duplice']
      },
      {
        name: 'Campione dell\'Alba',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 600, legno: 250, minerale: 200, cristalli: 200 },
          tempo: 660
        },
        statistiche: {
          attacco: 12,
          difesa: 10,
          velocita: 6,
          carico: 10
        },
        abilitaSpeciali: ['benedizione_dell_alba', 'leadership_mistica']
      },
      {
        name: 'Arcimago Guerriero',
        tipo: 'magico',
        costo: {
          risorse: { oro: 550, legno: 200, cristalli: 300 },
          tempo: 640
        },
        statistiche: {
          attacco: 11,
          difesa: 8,
          velocita: 4,
          carico: 7
        },
        abilitaSpeciali: ['maestria_arcana', 'potere_combinato']
      },
      {
        name: 'Sentinella Eterea',
        tipo: 'volante',
        costo: {
          risorse: { oro: 500, legno: 220, cristalli: 250 },
          tempo: 600
        },
        statistiche: {
          attacco: 9,
          difesa: 8,
          velocita: 9,
          carico: 8
        },
        abilitaSpeciali: ['forma_eterea', 'visione_superiore']
      }
    ],
    mezzorchi: [
      {
        name: 'Bruto da Battaglia',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 75 },
          tempo: 330
        },
        statistiche: {
          attacco: 8,
          difesa: 4,
          velocita: 4,
          carico: 10
        },
        abilitaSpeciali: ['furia_selvaggia']
      },
      {
        name: 'Guerriero Incatenato',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 200, legno: 100, minerale: 50 },
          tempo: 390
        },
        statistiche: {
          attacco: 10,
          difesa: 3,
          velocita: 5,
          carico: 8
        },
        abilitaSpeciali: ['berserker']
      },
      {
        name: 'Furia Mezzorchesca',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 120, minerale: 75 },
          tempo: 420
        },
        statistiche: {
          attacco: 12,
          difesa: 2,
          velocita: 6,
          carico: 6
        },
        abilitaSpeciali: ['sacrificio_letale']
      },
      {
        name: 'Cavaliere Selvaggio',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 400, legno: 200, minerale: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 9,
          difesa: 6,
          velocita: 8,
          carico: 10
        },
        abilitaSpeciali: ['carica_devastante']
      },
      {
        name: 'Scorticatore d\'Assedio',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 100 },
          tempo: 450
        },
        statistiche: {
          attacco: 11,
          difesa: 4,
          velocita: 3,
          carico: 7
        },
        abilitaSpeciali: ['distruzione_strutture']
      },
      {
        name: 'Campione di Guerra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 500, legno: 250, minerale: 150 },
          tempo: 600
        },
        statistiche: {
          attacco: 13,
          difesa: 8,
          velocita: 5,
          carico: 12
        },
        abilitaSpeciali: ['comando_brutale', 'intimidazione']
      },
      {
        name: 'Lanciatore d\'Asce',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 250, legno: 150, minerale: 80 },
          tempo: 420
        },
        statistiche: {
          attacco: 10,
          difesa: 3,
          velocita: 5,
          carico: 7
        },
        abilitaSpeciali: ['lancio_devastante', 'furia_del_lancio']
      },
      {
        name: 'Berserker Sanguinario',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 350, legno: 180, minerale: 120 },
          tempo: 480
        },
        statistiche: {
          attacco: 14,
          difesa: 2,
          velocita: 6,
          carico: 8
        },
        abilitaSpeciali: ['frenesia_sanguinaria', 'rigenerazione']
      },
      {
        name: 'Sciamano da Guerra',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 200 },
          tempo: 540
        },
        statistiche: {
          attacco: 8,
          difesa: 6,
          velocita: 4,
          carico: 7
        },
        abilitaSpeciali: ['potenziamento_tribale', 'maledizione_del_sangue']
      },
      {
        name: 'Dominatore di Bestie',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 450, legno: 200, minerale: 150 },
          tempo: 560
        },
        statistiche: {
          attacco: 11,
          difesa: 7,
          velocita: 7,
          carico: 11
        },
        abilitaSpeciali: ['comando_bestiale', 'ferocia_animale']
      },
      {
        name: 'Demolitore Pesante',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 500, legno: 250, minerale: 200 },
          tempo: 600
        },
        statistiche: {
          attacco: 15,
          difesa: 5,
          velocita: 2,
          carico: 6
        },
        abilitaSpeciali: ['impatto_devastante', 'distruzione_totale']
      },
      {
        name: 'Flagellatore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 100 },
          tempo: 450
        },
        statistiche: {
          attacco: 11,
          difesa: 4,
          velocita: 5,
          carico: 7
        },
        abilitaSpeciali: ['colpo_brutale', 'intimidazione_selvaggia']
      },
      {
        name: 'Signore del Tuono',
        tipo: 'magico',
        costo: {
          risorse: { oro: 550, legno: 200, cristalli: 250 },
          tempo: 620
        },
        statistiche: {
          attacco: 12,
          difesa: 5,
          velocita: 4,
          carico: 6
        },
        abilitaSpeciali: ['tempesta_furiosa', 'grido_di_guerra']
      },
      {
        name: 'Cacciatore di Teste',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 180, minerale: 120 },
          tempo: 520
        },
        statistiche: {
          attacco: 13,
          difesa: 3,
          velocita: 6,
          carico: 5
        },
        abilitaSpeciali: ['decapitazione', 'trofeo_di_guerra']
      },
      {
        name: 'Cavaliere del Terrore',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 600, legno: 300, minerale: 200 },
          tempo: 640
        },
        statistiche: {
          attacco: 12,
          difesa: 8,
          velocita: 8,
          carico: 9
        },
        abilitaSpeciali: ['terrore_montato', 'assalto_furioso']
      },
      {
        name: 'Gigante da Guerra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 700, legno: 350, minerale: 300 },
          tempo: 680
        },
        statistiche: {
          attacco: 16,
          difesa: 10,
          velocita: 3,
          carico: 15
        },
        abilitaSpeciali: ['forza_titanica', 'resistenza_sovrumana']
      }
    ],
    // Truppe delle razze non giocabili
    orchi: [
      {
        name: 'Berserker Orchesco',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 150, legno: 75 },
          tempo: 360
        },
        statistiche: {
          attacco: 10,
          difesa: 3,
          velocita: 5,
          carico: 12
        },
        abilitaSpeciali: ['furia_sanguinaria']
      },
      {
        name: 'Devastatore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 12,
          difesa: 4,
          velocita: 4,
          carico: 15
        },
        abilitaSpeciali: ['distruzione_totale']
      },
      {
        name: 'Sciamano di Guerra',
        tipo: 'magico',
        costo: {
          risorse: { oro: 250, legno: 100, cristalli: 100 },
          tempo: 420
        },
        statistiche: {
          attacco: 8,
          difesa: 6,
          velocita: 3,
          carico: 8
        },
        abilitaSpeciali: ['totem_battaglia']
      },
      {
        name: 'Massacratore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 200, minerale: 150 },
          tempo: 520
        },
        statistiche: {
          attacco: 14,
          difesa: 5,
          velocita: 4,
          carico: 13
        },
        abilitaSpeciali: ['colpo_mortale', 'intimidazione']
      },
      {
        name: 'Cavaliere del Cinghiale',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 450, legno: 250, minerale: 200 },
          tempo: 560
        },
        statistiche: {
          attacco: 11,
          difesa: 7,
          velocita: 7,
          carico: 14
        },
        abilitaSpeciali: ['carica_selvaggia', 'ferocia_bestiale']
      },
      {
        name: 'Lanciatore di Massi',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 500, legno: 300, minerale: 250 },
          tempo: 600
        },
        statistiche: {
          attacco: 15,
          difesa: 4,
          velocita: 2,
          carico: 10
        },
        abilitaSpeciali: ['bombardamento_pesante', 'demolizione']
      },
      {
        name: 'Guerriero del Sangue',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 350, legno: 180, minerale: 120 },
          tempo: 480
        },
        statistiche: {
          attacco: 13,
          difesa: 3,
          velocita: 5,
          carico: 11
        },
        abilitaSpeciali: ['sete_di_sangue', 'rigenerazione']
      },
      {
        name: 'Stregone Tribale',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 150, cristalli: 200 },
          tempo: 540
        },
        statistiche: {
          attacco: 9,
          difesa: 5,
          velocita: 3,
          carico: 7
        },
        abilitaSpeciali: ['maledizione_oscura', 'rituale_del_sangue']
      },
      {
        name: 'Capo Clan',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 600, legno: 300, minerale: 250 },
          tempo: 640
        },
        statistiche: {
          attacco: 15,
          difesa: 8,
          velocita: 4,
          carico: 16
        },
        abilitaSpeciali: ['comando_tribale', 'grido_di_guerra']
      },
      {
        name: 'Cacciatore di Teste',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 300, legno: 160, minerale: 100 },
          tempo: 450
        },
        statistiche: {
          attacco: 11,
          difesa: 4,
          velocita: 6,
          carico: 9
        },
        abilitaSpeciali: ['colpo_decapitante', 'trofeo_di_guerra']
      },
      {
        name: 'Dominatore di Wyvern',
        tipo: 'volante',
        costo: {
          risorse: { oro: 700, legno: 350, minerale: 300 },
          tempo: 680
        },
        statistiche: {
          attacco: 16,
          difesa: 6,
          velocita: 8,
          carico: 12
        },
        abilitaSpeciali: ['attacco_aereo', 'ruggito_terrificante']
      },
      {
        name: 'Guardiano del Totem',
        tipo: 'magico',
        costo: {
          risorse: { oro: 500, legno: 200, cristalli: 250 },
          tempo: 600
        },
        statistiche: {
          attacco: 10,
          difesa: 7,
          velocita: 3,
          carico: 8
        },
        abilitaSpeciali: ['protezione_ancestrale', 'potere_totemico']
      },
      {
        name: 'Demolitore di Fortezze',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 650, legno: 400, minerale: 350 },
          tempo: 660
        },
        statistiche: {
          attacco: 17,
          difesa: 5,
          velocita: 2,
          carico: 11
        },
        abilitaSpeciali: ['distruzione_massiva', 'assedio_brutale']
      },
      {
        name: 'Campione dell\'Orda',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 800, legno: 400, minerale: 400 },
          tempo: 720
        },
        statistiche: {
          attacco: 18,
          difesa: 9,
          velocita: 5,
          carico: 15
        },
        abilitaSpeciali: ['furia_dell_orda', 'supremazia_brutale']
      },
      {
        name: 'Signore della Guerra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 750, legno: 350, minerale: 350, cristalli: 200 },
          tempo: 700
        },
        statistiche: {
          attacco: 16,
          difesa: 10,
          velocita: 4,
          carico: 14
        },
        abilitaSpeciali: ['comando_supremo', 'aura_del_terrore']
      },
      {
        name: 'Sciamano Supremo',
        tipo: 'magico',
        costo: {
          risorse: { oro: 600, legno: 250, cristalli: 300 },
          tempo: 680
        },
        statistiche: {
          attacco: 12,
          difesa: 8,
          velocita: 3,
          carico: 9
        },
        abilitaSpeciali: ['potere_ancestrale', 'evocazione_spiriti']
      }
    ],
    goblin: [
      {
        name: 'Predone Goblin',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 75, legno: 40 },
          tempo: 240
        },
        statistiche: {
          attacco: 5,
          difesa: 2,
          velocita: 7,
          carico: 6
        },
        abilitaSpeciali: ['saccheggio']
      },
      {
        name: 'Bombardiere Goblin',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 200, legno: 100, minerale: 75 },
          tempo: 360
        },
        statistiche: {
          attacco: 8,
          difesa: 3,
          velocita: 4,
          carico: 5
        },
        abilitaSpeciali: ['bombe_artigianali']
      },
      {
        name: 'Sabotatore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 150, legno: 75, minerale: 50 },
          tempo: 300
        },
        statistiche: {
          attacco: 6,
          difesa: 3,
          velocita: 6,
          carico: 4
        },
        abilitaSpeciali: ['trappole_esplosive']
      },
      {
        name: 'Ladro Esperto',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 100, legno: 50 },
          tempo: 280
        },
        statistiche: {
          attacco: 4,
          difesa: 2,
          velocita: 8,
          carico: 7
        },
        abilitaSpeciali: ['furto_risorse', 'evasione']
      },
      {
        name: 'Lanciatore di Veleno',
        tipo: 'arcieri',
        costo: {
          risorse: { oro: 180, legno: 90, minerale: 60 },
          tempo: 340
        },
        statistiche: {
          attacco: 7,
          difesa: 2,
          velocita: 6,
          carico: 4
        },
        abilitaSpeciali: ['veleno_debilitante', 'tiro_rapido']
      },
      {
        name: 'Meccanico Pazzo',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 250, legno: 150, minerale: 100 },
          tempo: 400
        },
        statistiche: {
          attacco: 9,
          difesa: 4,
          velocita: 3,
          carico: 6
        },
        abilitaSpeciali: ['invenzioni_caotiche', 'riparazione_rapida']
      },
      {
        name: 'Infiltratore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 150, legno: 80, minerale: 40 },
          tempo: 320
        },
        statistiche: {
          attacco: 6,
          difesa: 3,
          velocita: 7,
          carico: 5
        },
        abilitaSpeciali: ['infiltrazione', 'sabotaggio_strutture']
      },
      {
        name: 'Alchimista Goblin',
        tipo: 'magico',
        costo: {
          risorse: { oro: 220, legno: 100, cristalli: 120 },
          tempo: 380
        },
        statistiche: {
          attacco: 5,
          difesa: 4,
          velocita: 5,
          carico: 6
        },
        abilitaSpeciali: ['pozioni_esplosive', 'nube_tossica']
      },
      {
        name: 'Cavaliere di Lupo',
        tipo: 'cavalleria',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 80 },
          tempo: 420
        },
        statistiche: {
          attacco: 8,
          difesa: 5,
          velocita: 9,
          carico: 8
        },
        abilitaSpeciali: ['attacco_rapido', 'morso_feroce']
      },
      {
        name: 'Maestro delle Trappole',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 200, legno: 120, minerale: 60 },
          tempo: 360
        },
        statistiche: {
          attacco: 5,
          difesa: 5,
          velocita: 6,
          carico: 7
        },
        abilitaSpeciali: ['trappole_avanzate', 'campo_minato']
      },
      {
        name: 'Artificiere Folle',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 350, legno: 180, minerale: 150 },
          tempo: 440
        },
        statistiche: {
          attacco: 10,
          difesa: 3,
          velocita: 4,
          carico: 5
        },
        abilitaSpeciali: ['esplosioni_a_catena', 'demolizione_mirata']
      },
      {
        name: 'Esploratore Aereo',
        tipo: 'volante',
        costo: {
          risorse: { oro: 280, legno: 140, minerale: 100 },
          tempo: 400
        },
        statistiche: {
          attacco: 6,
          difesa: 3,
          velocita: 8,
          carico: 6
        },
        abilitaSpeciali: ['ricognizione', 'bombardamento_leggero']
      },
      {
        name: 'Ingegnere del Caos',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 250, legno: 130, minerale: 120 },
          tempo: 380
        },
        statistiche: {
          attacco: 7,
          difesa: 4,
          velocita: 5,
          carico: 8
        },
        abilitaSpeciali: ['gadget_imprevedibili', 'sovraccarico_tecnologico']
      },
      {
        name: 'Assassino Goblin',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 320, legno: 160, cristalli: 100 },
          tempo: 420
        },
        statistiche: {
          attacco: 9,
          difesa: 2,
          velocita: 7,
          carico: 4
        },
        abilitaSpeciali: ['colpo_letale', 'veleno_mortale']
      },
      {
        name: 'Re dei Predoni',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 200, minerale: 150 },
          tempo: 480
        },
        statistiche: {
          attacco: 11,
          difesa: 6,
          velocita: 6,
          carico: 9
        },
        abilitaSpeciali: ['comando_predatorio', 'saccheggio_esperto']
      },
      {
        name: 'Stregone del Caos',
        tipo: 'magico',
        costo: {
          risorse: { oro: 350, legno: 150, cristalli: 180 },
          tempo: 460
        },
        statistiche: {
          attacco: 8,
          difesa: 4,
          velocita: 5,
          carico: 6
        },
        abilitaSpeciali: ['magia_caotica', 'esplosione_arcana']
      }
    ],
    troll: [
      {
        name: 'Gigante di Pietra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 400, legno: 200, minerale: 150 },
          tempo: 600
        },
        statistiche: {
          attacco: 15,
          difesa: 10,
          velocita: 2,
          carico: 20
        },
        abilitaSpeciali: ['pelle_rocciosa']
      },
      {
        name: 'Lanciatore di Massi',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 300, legno: 150, minerale: 100 },
          tempo: 480
        },
        statistiche: {
          attacco: 12,
          difesa: 6,
          velocita: 2,
          carico: 15
        },
        abilitaSpeciali: ['proiettili_massicci']
      },
      {
        name: 'Rigeneratore',
        tipo: 'magico',
        costo: {
          risorse: { oro: 350, legno: 175, cristalli: 125 },
          tempo: 540
        },
        statistiche: {
          attacco: 8,
          difesa: 12,
          velocita: 2,
          carico: 10
        },
        abilitaSpeciali: ['rigenerazione_potenziata']
      },
      {
        name: 'Frantumatore',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 450, legno: 220, minerale: 180 },
          tempo: 580
        },
        statistiche: {
          attacco: 16,
          difesa: 8,
          velocita: 2,
          carico: 18
        },
        abilitaSpeciali: ['colpo_devastante', 'intimidazione_massiccia']
      },
      {
        name: 'Guardiano delle Montagne',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 500, legno: 250, minerale: 200 },
          tempo: 620
        },
        statistiche: {
          attacco: 12,
          difesa: 14,
          velocita: 2,
          carico: 22
        },
        abilitaSpeciali: ['resistenza_montagnosa', 'scudo_di_pietra']
      },
      {
        name: 'Sciamano delle Caverne',
        tipo: 'magico',
        costo: {
          risorse: { oro: 400, legno: 200, cristalli: 180 },
          tempo: 560
        },
        statistiche: {
          attacco: 10,
          difesa: 10,
          velocita: 2,
          carico: 12
        },
        abilitaSpeciali: ['magia_della_terra', 'benedizione_della_montagna']
      },
      {
        name: 'Demolitore',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 550, legno: 300, minerale: 250 },
          tempo: 640
        },
        statistiche: {
          attacco: 18,
          difesa: 7,
          velocita: 1,
          carico: 16
        },
        abilitaSpeciali: ['distruzione_strutturale', 'impatto_sismico']
      },
      {
        name: 'Berserker di Pietra',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 480, legno: 240, minerale: 200 },
          tempo: 600
        },
        statistiche: {
          attacco: 17,
          difesa: 6,
          velocita: 3,
          carico: 14
        },
        abilitaSpeciali: ['furia_pietrificata', 'resistenza_al_dolore']
      },
      {
        name: 'Evocatore di Terremoti',
        tipo: 'magico',
        costo: {
          risorse: { oro: 600, legno: 250, cristalli: 300 },
          tempo: 660
        },
        statistiche: {
          attacco: 14,
          difesa: 8,
          velocita: 2,
          carico: 11
        },
        abilitaSpeciali: ['scossa_sismica', 'controllo_terreno']
      },
      {
        name: 'Colosso',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 700, legno: 350, minerale: 300 },
          tempo: 700
        },
        statistiche: {
          attacco: 20,
          difesa: 12,
          velocita: 1,
          carico: 25
        },
        abilitaSpeciali: ['forza_titanica', 'resistenza_leggendaria']
      },
      {
        name: 'Custode Ancestrale',
        tipo: 'magico',
        costo: {
          risorse: { oro: 550, legno: 250, cristalli: 250 },
          tempo: 620
        },
        statistiche: {
          attacco: 11,
          difesa: 13,
          velocita: 2,
          carico: 13
        },
        abilitaSpeciali: ['protezione_ancestrale', 'vincolo_della_terra']
      },
      {
        name: 'Spaccamontagne',
        tipo: 'assedio',
        costo: {
          risorse: { oro: 650, legno: 350, minerale: 300 },
          tempo: 680
        },
        statistiche: {
          attacco: 19,
          difesa: 8,
          velocita: 1,
          carico: 18
        },
        abilitaSpeciali: ['demolizione_massiva', 'valanga']
      },
      {
        name: 'Campione delle Montagne',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 800, legno: 400, minerale: 350 },
          tempo: 720
        },
        statistiche: {
          attacco: 18,
          difesa: 15,
          velocita: 2,
          carico: 20
        },
        abilitaSpeciali: ['potenza_montana', 'leadership_possente']
      },
      {
        name: 'Signore delle Caverne',
        tipo: 'magico',
        costo: {
          risorse: { oro: 750, legno: 300, cristalli: 350 },
          tempo: 700
        },
        statistiche: {
          attacco: 15,
          difesa: 11,
          velocita: 2,
          carico: 15
        },
        abilitaSpeciali: ['dominio_sotterraneo', 'magia_primordiale']
      },
      {
        name: 'Gigante Antico',
        tipo: 'fanteria',
        costo: {
          risorse: { oro: 900, legno: 450, minerale: 400 },
          tempo: 740
        },
        statistiche: {
          attacco: 22,
          difesa: 16,
          velocita: 1,
          carico: 30
        },
        abilitaSpeciali: ['forza_ancestrale', 'invulnerabilità']
      },
      {
        name: 'Araldo del Cataclisma',
        tipo: 'magico',
        costo: {
          risorse: { oro: 850, legno: 350, cristalli: 400 },
          tempo: 720
        },
        statistiche: {
          attacco: 17,
          difesa: 9,
          velocita: 2,
          carico: 14
        },
        abilitaSpeciali: ['cataclisma', 'furia_della_terra']
      }
    ]
  };

  // Ottieni tutte le razze dal database
  const Race = require('./Race');
  const races = await Race.findAll();

  for (const race of races) {
    // Verifica se esistono truppe specifiche per questa razza
    const raceTroops = troopTypes[race.code];
    if (!raceTroops) continue;

    // Crea o aggiorna ogni truppa specifica per la razza
    for (const troopType of raceTroops) {
      const troop = { ...troopType };
      troop.raceId = race.id;

      await Troop.findOrCreate({
        where: {
          name: troop.name,
          raceId: race.id
        },
        defaults: troop
      });
    }
  }
};

// Definizione delle associazioni
Troop.associate = (models) => {
  Troop.belongsTo(models.Race, {
    foreignKey: 'race_id',
    as: 'race'
  });
  Troop.hasMany(models.PlayerTroop, {
    foreignKey: 'troopId',
    as: 'playerTroops'
  });
  Troop.hasMany(models.TroopTrainingCost, {
    foreignKey: 'troop_id',
    as: 'trainingCosts'
  });
};

export default Troop;