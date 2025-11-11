import express from 'express';
import {
  getPlayerCities,
  getCityById,
  createCity,
  updateCity,
  deleteCity,
  getCitiesStats
} from '../controllers/cityController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Tutte le rotte delle città richiedono autenticazione
router.use(verifyToken);

// GET /api/cities - Ottieni tutte le città del giocatore
router.get('/', getPlayerCities);

// GET /api/cities/stats - Ottieni statistiche delle città
router.get('/stats', getCitiesStats);

// GET /api/cities/:cityId - Ottieni una città specifica
router.get('/:cityId', getCityById);

// POST /api/cities - Crea una nuova città
router.post('/', createCity);

// PUT /api/cities/:cityId - Aggiorna una città esistente
router.put('/:cityId', updateCity);

// DELETE /api/cities/:cityId - Elimina una città
router.delete('/:cityId', deleteCity);

export default router;