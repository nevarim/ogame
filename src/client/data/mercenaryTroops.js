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
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Attacco Rapido', 'Schivata Aerea']
      },
      {
        id: 'tengu_shadowwing',
        name: 'Ombra Alata',
        tipo: 'volante',
        statistiche: { attacco: 70, difesa: 40, velocita: 100, carico: 25 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Volo Silenzioso', 'Attacco a Sorpresa']
      },
      {
        id: 'tengu_stormcaller',
        name: 'Evocatore delle Tempeste',
        tipo: 'magico',
        statistiche: { attacco: 90, difesa: 35, velocita: 85, carico: 20 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Controllo dei Venti', 'Fulmine Guidato']
      },
      {
        id: 'tengu_scout',
        name: 'Esploratore Celeste',
        tipo: 'arcieri',
        statistiche: { attacco: 60, difesa: 30, velocita: 95, carico: 35 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Vista Acuta', 'Ricognizione Aerea']
      },
      {
        id: 'tengu_warrior',
        name: 'Guerriero del Vento',
        tipo: 'fanteria',
        statistiche: { attacco: 75, difesa: 55, velocita: 80, carico: 40 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Raffica di Colpi', 'Parata Agile']
      },
      {
        id: 'tengu_assassin',
        name: 'Assassino Piumato',
        tipo: 'fanteria',
        statistiche: { attacco: 95, difesa: 25, velocita: 95, carico: 15 },
        // Costo gestito dal backend tramite database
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
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Formazione a Scudo', 'Disciplina Militare']
      },
      {
        id: 'hobgoblin_siegemaster',
        name: 'Lanciere d\'Assedio',
        tipo: 'assedio',
        statistiche: { attacco: 90, difesa: 70, velocita: 45, carico: 60 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Sfondamento', 'Tattiche d\'Assedio']
      },
      {
        id: 'hobgoblin_tactician',
        name: 'Tattico di Guerra',
        tipo: 'fanteria',
        statistiche: { attacco: 65, difesa: 75, velocita: 55, carico: 45 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Comando Tattico', 'Coordinamento']
      },
      {
        id: 'hobgoblin_crossbowman',
        name: 'Balestriere Pesante',
        tipo: 'arcieri',
        statistiche: { attacco: 85, difesa: 50, velocita: 50, carico: 35 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Tiro Perforante', 'Mira Precisa']
      },
      {
        id: 'hobgoblin_engineer',
        name: 'Ingegnere d\'Assedio',
        tipo: 'assedio',
        statistiche: { attacco: 60, difesa: 80, velocita: 40, carico: 70 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Costruzione Rapida', 'Riparazione']
      },
      {
        id: 'hobgoblin_elite',
        name: 'Guardia d\'Elite',
        tipo: 'fanteria',
        statistiche: { attacco: 80, difesa: 90, velocita: 50, carico: 55 },
        // Costo gestito dal backend tramite database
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
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Fuoco Infernale', 'Maledizione Oscura']
      },
      {
        id: 'tiefling_guardian',
        name: 'Guardiano delle Fiamme',
        tipo: 'fanteria',
        statistiche: { attacco: 80, difesa: 85, velocita: 65, carico: 45 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Aura Infernale', 'Resistenza al Fuoco']
      },
      {
        id: 'tiefling_hellknight',
        name: 'Cavaliere Infernale',
        tipo: 'cavalleria',
        statistiche: { attacco: 90, difesa: 75, velocita: 80, carico: 50 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Carica Infuocata', 'Terrore Demoniaco']
      },
      {
        id: 'tiefling_pyromancer',
        name: 'Piromante Oscuro',
        tipo: 'magico',
        statistiche: { attacco: 100, difesa: 35, velocita: 60, carico: 20 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Esplosione Infernale', 'Muro di Fuoco']
      },
      {
        id: 'tiefling_shadowblade',
        name: 'Lama dell\'Ombra',
        tipo: 'fanteria',
        statistiche: { attacco: 85, difesa: 60, velocita: 85, carico: 30 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Colpo Oscuro', 'Furtività Demoniaca']
      },
      {
        id: 'tiefling_soulhunter',
        name: 'Cacciatore di Anime',
        tipo: 'arcieri',
        statistiche: { attacco: 88, difesa: 45, velocita: 75, carico: 35 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Freccia Infernale', 'Marchio del Cacciatore']
      }
    ]
  },
  dragonborn: {
    name: 'Dragonborn',
    icon: '🐉',
    description: 'Discendenti dei draghi con soffio elementale e scaglie resistenti.',
    troops: [
      {
        id: 'dragonborn_warrior',
        name: 'Guerriero Draconico',
        tipo: 'fanteria',
        statistiche: { attacco: 100, difesa: 95, velocita: 60, carico: 55 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Soffio Draconico', 'Scaglie Resistenti']
      },
      {
        id: 'dragonborn_paladin',
        name: 'Paladino del Drago',
        tipo: 'cavalleria',
        statistiche: { attacco: 90, difesa: 110, velocita: 50, carico: 60 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Benedizione Draconica', 'Guarigione']
      },
      {
        id: 'dragonborn_mage',
        name: 'Mago Draconico',
        tipo: 'magico',
        statistiche: { attacco: 110, difesa: 60, velocita: 50, carico: 30 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Magia Draconica', 'Metamagia']
      },
      {
        id: 'dragonborn_berserker',
        name: 'Berserker Draconico',
        tipo: 'fanteria',
        statistiche: { attacco: 120, difesa: 70, velocita: 70, carico: 40 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Furia Draconica', 'Rigenerazione']
      }
    ]
  },
  githyanki: {
    name: 'Githyanki',
    icon: '🧠',
    description: 'Guerrieri psionici provenienti dal Piano Astrale.',
    troops: [
      {
        id: 'githyanki_warrior',
        name: 'Guerriero Psionico',
        tipo: 'fanteria',
        statistiche: { attacco: 90, difesa: 85, velocita: 70, carico: 45 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Lama Psionica', 'Telecinesi']
      },
      {
        id: 'githyanki_knight',
        name: 'Cavaliere Astrale',
        tipo: 'cavalleria',
        statistiche: { attacco: 105, difesa: 80, velocita: 100, carico: 50 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Viaggio Astrale', 'Lama Argentata']
      },
      {
        id: 'githyanki_inquisitor',
        name: 'Inquisitore Mentale',
        tipo: 'magico',
        statistiche: { attacco: 85, difesa: 70, velocita: 60, carico: 35 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Lettura della Mente', 'Controllo Mentale']
      },
      {
        id: 'githyanki_assassin',
        name: 'Assassino Astrale',
        tipo: 'fanteria',
        statistiche: { attacco: 110, difesa: 60, velocita: 90, carico: 25 },
        // Costo gestito dal backend tramite database
        abilitaSpeciali: ['Teletrasporto Astrale', 'Lama Psionica']
      }
    ]
  }
};