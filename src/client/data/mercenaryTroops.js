// Definizione delle razze mercenarie e delle loro truppe
export const mercenaryRaces = {
  tengu: {
    name: 'Tengu',
    icon: '🐦',
    description: 'Uccelli umanoidi agili e rapidi, eccellenti come assassini o scout.',
    troops: [
      {
        id: 'tengu_bladedancer',
        name: 'Spadaccino Tengu',
        tipo: 'fanteria',
        statistiche: { attacco: 85, difesa: 45, velocita: 90, carico: 30 },
        costo: { risorse: { oro: 150, cristalli: 50 }, tempo: 45 },
        abilitaSpeciali: ['Attacco Rapido', 'Schivata Aerea']
      },
      {
        id: 'tengu_shadowwing',
        name: 'Ombra Alata',
        tipo: 'volante',
        statistiche: { attacco: 70, difesa: 40, velocita: 100, carico: 25 },
        costo: { risorse: { oro: 130, cristalli: 60 }, tempo: 40 },
        abilitaSpeciali: ['Volo Silenzioso', 'Attacco a Sorpresa']
      },
      {
        id: 'tengu_stormcaller',
        name: 'Evocatore delle Tempeste',
        tipo: 'magico',
        statistiche: { attacco: 90, difesa: 35, velocita: 85, carico: 20 },
        costo: { risorse: { oro: 180, cristalli: 90 }, tempo: 55 },
        abilitaSpeciali: ['Controllo dei Venti', 'Fulmine Guidato']
      },
      {
        id: 'tengu_scout',
        name: 'Esploratore Celeste',
        tipo: 'arcieri',
        statistiche: { attacco: 60, difesa: 30, velocita: 95, carico: 35 },
        costo: { risorse: { oro: 120, cristalli: 40 }, tempo: 35 },
        abilitaSpeciali: ['Vista Acuta', 'Ricognizione Aerea']
      },
      {
        id: 'tengu_warrior',
        name: 'Guerriero del Vento',
        tipo: 'fanteria',
        statistiche: { attacco: 75, difesa: 55, velocita: 80, carico: 40 },
        costo: { risorse: { oro: 140, cristalli: 45 }, tempo: 50 },
        abilitaSpeciali: ['Raffica di Colpi', 'Parata Agile']
      },
      {
        id: 'tengu_assassin',
        name: 'Assassino Piumato',
        tipo: 'fanteria',
        statistiche: { attacco: 95, difesa: 25, velocita: 95, carico: 15 },
        costo: { risorse: { oro: 170, cristalli: 70 }, tempo: 60 },
        abilitaSpeciali: ['Colpo Letale', 'Mimetismo Aereo']
      }
    ]
  },
  hobgoblin: {
    name: 'Hobgoblin',
    icon: '🛡️',
    description: 'Guerrieri disciplinati, specializzati in tattiche di gruppo e assedi.',
    troops: [
      {
        id: 'hobgoblin_legionnaire',
        name: 'Legionario Hobgoblin',
        tipo: 'fanteria',
        statistiche: { attacco: 70, difesa: 85, velocita: 60, carico: 50 },
        costo: { risorse: { ferro: 160, oro: 120 }, tempo: 55 },
        abilitaSpeciali: ['Formazione a Scudo', 'Disciplina Militare']
      },
      {
        id: 'hobgoblin_siegemaster',
        name: 'Lanciere d\'Assedio',
        tipo: 'assedio',
        statistiche: { attacco: 90, difesa: 70, velocita: 45, carico: 60 },
        costo: { risorse: { ferro: 200, legno: 150 }, tempo: 65 },
        abilitaSpeciali: ['Sfondamento', 'Tattiche d\'Assedio']
      },
      {
        id: 'hobgoblin_tactician',
        name: 'Tattico di Guerra',
        tipo: 'fanteria',
        statistiche: { attacco: 65, difesa: 75, velocita: 55, carico: 45 },
        costo: { risorse: { oro: 140, ferro: 130 }, tempo: 50 },
        abilitaSpeciali: ['Comando Tattico', 'Coordinamento']
      },
      {
        id: 'hobgoblin_crossbowman',
        name: 'Balestriere Pesante',
        tipo: 'arcieri',
        statistiche: { attacco: 85, difesa: 50, velocita: 50, carico: 35 },
        costo: { risorse: { legno: 170, ferro: 110 }, tempo: 45 },
        abilitaSpeciali: ['Tiro Perforante', 'Mira Precisa']
      },
      {
        id: 'hobgoblin_engineer',
        name: 'Ingegnere d\'Assedio',
        tipo: 'assedio',
        statistiche: { attacco: 60, difesa: 80, velocita: 40, carico: 70 },
        costo: { risorse: { ferro: 180, legno: 160 }, tempo: 70 },
        abilitaSpeciali: ['Costruzione Rapida', 'Riparazione']
      },
      {
        id: 'hobgoblin_elite',
        name: 'Guardia d\'Elite',
        tipo: 'fanteria',
        statistiche: { attacco: 80, difesa: 90, velocita: 50, carico: 55 },
        costo: { risorse: { ferro: 190, oro: 150 }, tempo: 60 },
        abilitaSpeciali: ['Resistenza Superiore', 'Contrattacco']
      }
    ]
  },
  tiefling: {
    name: 'Tiefling',
    icon: '🔥',
    description: 'Umanoidi con sangue demoniaco, capaci di magie oscure e fuoco infernale.',
    troops: [
      {
        id: 'tiefling_warlock',
        name: 'Stregone Infernale',
        tipo: 'magico',
        statistiche: { attacco: 95, difesa: 40, velocita: 70, carico: 25 },
        costo: { risorse: { cristalli: 200, oro: 150 }, tempo: 65 },
        abilitaSpeciali: ['Fuoco Infernale', 'Maledizione Oscura']
      },
      {
        id: 'tiefling_guardian',
        name: 'Guardiano delle Fiamme',
        tipo: 'fanteria',
        statistiche: { attacco: 80, difesa: 85, velocita: 65, carico: 45 },
        costo: { risorse: { ferro: 170, cristalli: 130 }, tempo: 60 },
        abilitaSpeciali: ['Aura Infernale', 'Resistenza al Fuoco']
      },
      {
        id: 'tiefling_hellknight',
        name: 'Cavaliere Infernale',
        tipo: 'cavalleria',
        statistiche: { attacco: 90, difesa: 75, velocita: 80, carico: 50 },
        costo: { risorse: { ferro: 190, cristalli: 160 }, tempo: 70 },
        abilitaSpeciali: ['Carica Infuocata', 'Terrore Demoniaco']
      },
      {
        id: 'tiefling_pyromancer',
        name: 'Piromante Oscuro',
        tipo: 'magico',
        statistiche: { attacco: 100, difesa: 35, velocita: 60, carico: 20 },
        costo: { risorse: { cristalli: 220, oro: 140 }, tempo: 75 },
        abilitaSpeciali: ['Esplosione Infernale', 'Muro di Fuoco']
      },
      {
        id: 'tiefling_shadowblade',
        name: 'Lama dell\'Ombra',
        tipo: 'fanteria',
        statistiche: { attacco: 85, difesa: 60, velocita: 85, carico: 30 },
        costo: { risorse: { ferro: 160, cristalli: 140 }, tempo: 55 },
        abilitaSpeciali: ['Colpo Oscuro', 'Furtività Demoniaca']
      },
      {
        id: 'tiefling_soulhunter',
        name: 'Cacciatore di Anime',
        tipo: 'arcieri',
        statistiche: { attacco: 88, difesa: 45, velocita: 75, carico: 35 },
        costo: { risorse: { legno: 150, cristalli: 170 }, tempo: 65 },
        abilitaSpeciali: ['Freccia Infernale', 'Marchio del Cacciatore']
      }
    ]
  }
  // Altre razze mercenarie verranno aggiunte in seguito
};