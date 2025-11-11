import Player from '../models/Player.js';
import Race from '../models/Race.js';
import Building from '../models/Building.js';
import Research from '../models/Research.js';
import Resource from '../models/Resource.js';
import Troop from '../models/Troop.js';
import MagicalBeast from '../models/MagicalBeast.js';
import MercenaryTroop from '../models/MercenaryTroop.js';
import AIImageService from '../services/AIImageService.js';

// Ottieni statistiche generali del gioco
export const getGameStats = async (req, res) => {
  try {
    const totalPlayers = await Player.count();
    const onlinePlayers = await Player.count({ where: { status: 'online' } });
    const totalRaces = await Race.count();
    const totalBuildings = await Building.count();
    const totalResearches = await Research.count();
    const totalTroops = await Troop.count();
    const totalMagicalBeasts = await MagicalBeast.count();
    const totalMercenaryTroops = await MercenaryTroop.count();

    res.json({
      totalPlayers,
      onlinePlayers,
      totalRaces,
      totalBuildings,
      totalResearches,
      totalTroops,
      totalMagicalBeasts,
      totalMercenaryTroops
    });
  } catch (error) {
    console.error('Errore nel recupero delle statistiche:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Ottieni lista di tutti i giocatori
export const getAllPlayers = async (req, res) => {
  try {
    const players = await Player.findAll({
      attributes: ['id', 'username', 'email', 'race_id', 'level', 'experience_points', 'status', 'is_admin', 'created_at'],
      include: [{
        model: Race,
        attributes: ['name']
      }]
    });

    res.json(players);
  } catch (error) {
    console.error('Errore nel recupero dei giocatori:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Aggiorna privilegi admin di un giocatore
export const updatePlayerAdminStatus = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { is_admin } = req.body;

    const player = await Player.findByPk(playerId);
    if (!player) {
      return res.status(404).json({ message: 'Giocatore non trovato' });
    }

    await player.update({ is_admin });
    res.json({ message: 'Privilegi admin aggiornati con successo', player });
  } catch (error) {
    console.error('Errore nell\'aggiornamento privilegi admin:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Genera immagine AI per una truppa
export const generateTroopImage = async (req, res) => {
  try {
    const { troopId, prompt, style = 'fantasy' } = req.body;

    if (!troopId || !prompt) {
      return res.status(400).json({ message: 'ID truppa e prompt sono richiesti' });
    }

    // Verifica che la truppa esista
    const troop = await Troop.findByPk(troopId);
    if (!troop) {
      return res.status(404).json({ message: 'Truppa non trovata' });
    }

    // Genera l'immagine usando il servizio AI
    const imageResult = await AIImageService.generateImage(prompt, {
      style,
      size: '1024x1024',
      quality: 'hd'
    });

    if (!imageResult.success) {
      return res.status(500).json({ message: 'Errore nella generazione dell\'immagine', error: imageResult.error });
    }

    res.json({
      message: 'Immagine generata con successo',
      imageUrl: imageResult.imageUrl,
      troopId,
      prompt
    });
  } catch (error) {
    console.error('Errore nella generazione immagine truppa:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Genera immagine AI per una bestia magica
export const generateMagicalBeastImage = async (req, res) => {
  try {
    const { beastId, prompt, style = 'fantasy' } = req.body;

    if (!beastId || !prompt) {
      return res.status(400).json({ message: 'ID bestia e prompt sono richiesti' });
    }

    // Verifica che la bestia esista
    const beast = await MagicalBeast.findByPk(beastId);
    if (!beast) {
      return res.status(404).json({ message: 'Bestia magica non trovata' });
    }

    // Genera l'immagine usando il servizio AI
    const imageResult = await AIImageService.generateImage(prompt, {
      style,
      size: '1024x1024',
      quality: 'hd'
    });

    if (!imageResult.success) {
      return res.status(500).json({ message: 'Errore nella generazione dell\'immagine', error: imageResult.error });
    }

    res.json({
      message: 'Immagine generata con successo',
      imageUrl: imageResult.imageUrl,
      beastId,
      prompt
    });
  } catch (error) {
    console.error('Errore nella generazione immagine bestia:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Ottieni configurazione del gioco
export const getGameConfig = async (req, res) => {
  try {
    const races = await Race.findAll();
    const buildings = await Building.findAll();
    const researches = await Research.findAll();
    const resources = await Resource.findAll();
    const troops = await Troop.findAll();
    const magicalBeasts = await MagicalBeast.findAll();
    const mercenaryTroops = await MercenaryTroop.findAll();

    res.json({
      races,
      buildings,
      researches,
      resources,
      troops,
      magicalBeasts,
      mercenaryTroops
    });
  } catch (error) {
    console.error('Errore nel recupero configurazione gioco:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Aggiorna configurazione di una razza
export const updateRaceConfig = async (req, res) => {
  try {
    const { raceId } = req.params;
    const updateData = req.body;

    const race = await Race.findByPk(raceId);
    if (!race) {
      return res.status(404).json({ message: 'Razza non trovata' });
    }

    await race.update(updateData);
    res.json({ message: 'Configurazione razza aggiornata con successo', race });
  } catch (error) {
    console.error('Errore nell\'aggiornamento configurazione razza:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Aggiorna configurazione di un edificio
export const updateBuildingConfig = async (req, res) => {
  try {
    const { buildingId } = req.params;
    const updateData = req.body;

    const building = await Building.findByPk(buildingId);
    if (!building) {
      return res.status(404).json({ message: 'Edificio non trovato' });
    }

    await building.update(updateData);
    res.json({ message: 'Configurazione edificio aggiornata con successo', building });
  } catch (error) {
    console.error('Errore nell\'aggiornamento configurazione edificio:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};

// Aggiorna configurazione di una truppa
export const updateTroopConfig = async (req, res) => {
  try {
    const { troopId } = req.params;
    const updateData = req.body;

    const troop = await Troop.findByPk(troopId);
    if (!troop) {
      return res.status(404).json({ message: 'Truppa non trovata' });
    }

    await troop.update(updateData);
    res.json({ message: 'Configurazione truppa aggiornata con successo', troop });
  } catch (error) {
    console.error('Errore nell\'aggiornamento configurazione truppa:', error);
    res.status(500).json({ message: 'Errore interno del server' });
  }
};