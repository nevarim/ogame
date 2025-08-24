const Troop = require('../models/Troop');
const Race = require('../models/Race');

const getTroopsMetadata = async (req, res) => {
  try {
    const troops = await Troop.findAll({
      include: [{
        model: Race,
        as: 'race',
        attributes: ['name']
      }],
      attributes: [
        'id',
        'name',
        'tipo',
        'costo',
        'statistiche',
        'abilitaSpeciali',
        'requisitiRicerca',
        'requisitiEdifici'
      ]
    });

    const formattedTroops = troops.map(troop => ({
      id: troop.id,
      name: troop.name,
      race: troop.race.name,
      tipo: troop.tipo,
      costo: {
        risorse: troop.costo.risorse,
        tempo: troop.costo.tempo
      },
      statistiche: {
        attacco: troop.statistiche.attacco,
        difesa: troop.statistiche.difesa,
        velocita: troop.statistiche.velocita,
        carico: troop.statistiche.carico
      },
      abilitaSpeciali: troop.abilitaSpeciali,
      requisiti: {
        ricerca: troop.requisitiRicerca,
        edifici: troop.requisitiEdifici
      }
    }));

    res.json({
      success: true,
      data: formattedTroops
    });
  } catch (error) {
    console.error('Errore nel recupero dei metadati delle truppe:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

module.exports = {
  getTroopsMetadata
};