const AIImageService = require('../services/AIImageService');
const Creature = require('../models/Creature');

class AIImageController {
  async generaImmagineCreatura(req, res) {
    try {
      const { creatureId } = req.params;
      const parametri = req.body;

      // Verifica che la creatura esista
      const creature = await Creature.findByPk(creatureId);
      if (!creature) {
        return res.status(404).json({ errore: 'Creatura non trovata' });
      }

      // Genera l'immagine usando il servizio AI
      const immagine = await AIImageService.generaImmagineCreatura(creature, parametri);
      
      res.json({
        successo: true,
        immagine
      });
    } catch (error) {
      console.error('Errore nella generazione dell\'immagine:', error);
      res.status(500).json({
        errore: 'Errore durante la generazione dell\'immagine',
        dettagli: error.message
      });
    }
  }

  async getImmaginiCreatura(req, res) {
    try {
      const { creatureId } = req.params;

      // Verifica che la creatura esista
      const creature = await Creature.findByPk(creatureId);
      if (!creature) {
        return res.status(404).json({ errore: 'Creatura non trovata' });
      }

      // Recupera tutte le immagini generate per questa creatura
      const immagini = await AIImageService.getImmaginiCreatura(creatureId);
      
      res.json({
        successo: true,
        immagini
      });
    } catch (error) {
      console.error('Errore nel recupero delle immagini:', error);
      res.status(500).json({
        errore: 'Errore durante il recupero delle immagini',
        dettagli: error.message
      });
    }
  }
}

module.exports = new AIImageController();