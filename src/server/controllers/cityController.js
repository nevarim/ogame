import City from '../models/City.js';
import { verifyToken } from '../config/auth.js';

// Ottieni tutte le città del giocatore
export const getPlayerCities = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const cities = await City.findAll({
      where: {
        player_id: playerId
      },
      order: [['is_capital', 'DESC'], ['created_at', 'ASC']]
    });
    
    res.json({
      success: true,
      data: cities
    });
  } catch (error) {
    console.error('Errore nel recupero delle città del giocatore:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni una città specifica
export const getCityById = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { cityId } = req.params;
    
    const city = await City.findOne({
      where: {
        id: cityId,
        player_id: playerId
      }
    });
    
    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'Città non trovata'
      });
    }
    
    res.json({
      success: true,
      data: city
    });
  } catch (error) {
    console.error('Errore nel recupero della città:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Crea una nuova città (colonia o raccolta risorse)
export const createCity = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { name, type, coord_x, coord_y } = req.body;
    
    // Validazione input
    if (!name || !type || coord_x === undefined || coord_y === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Nome, tipo e coordinate sono richiesti'
      });
    }
    
    // Verifica che il tipo sia valido
    const validTypes = ['città', 'colonia', 'raccolta_risorse'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo di città non valido. Tipi permessi: città, colonia, raccolta_risorse'
      });
    }
    
    // Verifica che le coordinate non siano già occupate
    const existingCity = await City.findOne({
      where: {
        coord_x,
        coord_y
      }
    });
    
    if (existingCity) {
      return res.status(409).json({
        success: false,
        message: 'Le coordinate sono già occupate da un\'altra città'
      });
    }
    
    // Crea la nuova città
    const newCity = await City.create({
      player_id: playerId,
      name,
      type,
      coord_x,
      coord_y,
      is_capital: false, // Solo la prima città può essere capitale
      population: type === 'raccolta_risorse' ? 500 : 1000,
      max_population: type === 'raccolta_risorse' ? 2000 : 5000
    });
    
    res.status(201).json({
      success: true,
      message: 'Città creata con successo',
      data: newCity
    });
  } catch (error) {
    console.error('Errore nella creazione della città:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Aggiorna una città esistente
export const updateCity = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { cityId } = req.params;
    const { name } = req.body;
    
    // Trova la città
    const city = await City.findOne({
      where: {
        id: cityId,
        player_id: playerId
      }
    });
    
    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'Città non trovata'
      });
    }
    
    // Aggiorna solo il nome (per ora)
    if (name) {
      city.name = name;
      await city.save();
    }
    
    res.json({
      success: true,
      message: 'Città aggiornata con successo',
      data: city
    });
  } catch (error) {
    console.error('Errore nell\'aggiornamento della città:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Elimina una città (non la capitale)
export const deleteCity = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { cityId } = req.params;
    
    // Trova la città
    const city = await City.findOne({
      where: {
        id: cityId,
        player_id: playerId
      }
    });
    
    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'Città non trovata'
      });
    }
    
    // Non permettere l'eliminazione della capitale
    if (city.is_capital) {
      return res.status(403).json({
        success: false,
        message: 'Non è possibile eliminare la città capitale'
      });
    }
    
    // Elimina la città
    await city.destroy();
    
    res.json({
      success: true,
      message: 'Città eliminata con successo'
    });
  } catch (error) {
    console.error('Errore nell\'eliminazione della città:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

// Ottieni statistiche delle città del giocatore
export const getCitiesStats = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const cities = await City.findAll({
      where: {
        player_id: playerId
      }
    });
    
    const stats = {
      totalCities: cities.length,
      capitalCity: cities.find(city => city.is_capital)?.name || null,
      totalPopulation: cities.reduce((sum, city) => sum + city.population, 0),
      maxPopulation: cities.reduce((sum, city) => sum + city.max_population, 0),
      cityTypes: {
        città: cities.filter(city => city.type === 'città').length,
        colonia: cities.filter(city => city.type === 'colonia').length,
        raccolta_risorse: cities.filter(city => city.type === 'raccolta_risorse').length
      }
    };
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Errore nel recupero delle statistiche delle città:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};