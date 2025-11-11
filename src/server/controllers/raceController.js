import Race from '../models/Race.js';
import City from '../models/City.js';

// Ottieni tutte le razze giocabili
export const getPlayableRaces = async (req, res) => {
  try {
    const races = await Race.findAll({
      where: {
        playable: true
      },
      attributes: ['id', 'name', 'code', 'description', 'traits', 'resource_modifiers', 'combat_modifiers'],
      order: [['name', 'ASC']]
    });

    res.json(races);
  } catch (error) {
    console.error('Errore nel recupero delle razze giocabili:', error);
    res.status(500).json({ message: 'Errore del server nel recupero delle razze' });
  }
};

// Aggiorna la razza di un player
export const updatePlayerRace = async (req, res) => {
  try {
    // Usa l'ID del player dal token JWT per sicurezza
    const playerId = req.user.id;
    const { raceId } = req.body;

    // Validazione input
    if (!raceId) {
      return res.status(400).json({ message: 'Race ID è richiesto' });
    }

    // Verifica che la razza sia giocabile
    const race = await Race.findOne({
      where: {
        id: raceId,
        playable: true
      }
    });

    if (!race) {
      return res.status(404).json({ message: 'Razza non trovata o non giocabile' });
    }

    // Importa Player qui per evitare dipendenze circolari
    const { default: Player } = await import('../models/Player.js');
    
    // Aggiorna la razza del player
    const [updatedRows] = await Player.update(
      { race_id: raceId },
      { where: { id: playerId } }
    );

    if (updatedRows === 0) {
      return res.status(404).json({ message: 'Player non trovato' });
    }

    // Recupera il player aggiornato
    const updatedPlayer = await Player.findByPk(playerId, {
      include: [{
        model: Race,
        as: 'race',
        attributes: ['id', 'name', 'code', 'description']
      }]
    });

    // Crea la prima città (capitale) se non esiste già
    const existingCity = await City.findOne({
      where: {
        player_id: playerId,
        is_capital: true
      }
    });

    if (!existingCity) {
      await City.create({
        player_id: playerId,
        name: `${updatedPlayer.username} - Capitale`,
        type: 'città',
        coord_x: playerId * 10, // Coordinate temporanee basate sull'ID del giocatore
        coord_y: playerId * 10,
        is_capital: true,
        population: 1000,
        max_population: 5000
      });
      console.log(`Città capitale creata per il giocatore ${updatedPlayer.username}`);
    }

    res.json({
      success: true,
      message: 'Razza aggiornata con successo',
      player: {
        id: updatedPlayer.id,
        username: updatedPlayer.username,
        race_id: updatedPlayer.race_id,
        race: updatedPlayer.Race
      }
    });
  } catch (error) {
    console.error('Errore nell\'aggiornamento della razza del player:', error);
    res.status(500).json({ message: 'Errore del server nell\'aggiornamento della razza' });
  }
};