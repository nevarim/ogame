const axios = require('axios');
const CreatureImage = require('../models/CreatureImage');

class AIImageService {
  constructor() {
    this.apiKey = process.env.CIVITAI_API_KEY;
    this.baseUrl = 'https://api.civitai.com/v1';
  }

  async generaImmagineCreatura(creature, parametri = {}) {
    try {
      // Crea un prompt basato sulle caratteristiche della creatura
      const prompt = this.creaPromptCreatura(creature);

      // Crea un record iniziale nel database
      const immagineRecord = await CreatureImage.create({
        creatureId: creature.id,
        promptUsato: prompt,
        modelloIA: parametri.modello || 'stable-diffusion',
        parametriGenerazione: parametri,
        stato: 'in_generazione'
      });

      // Configura la richiesta all'API di Civitai
      const response = await axios.post(`${this.baseUrl}/images/generate`, {
        prompt,
        model: parametri.modello,
        ...parametri
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      // Aggiorna il record con l'URL dell'immagine generata
      await immagineRecord.update({
        imageUrl: response.data.url,
        stato: 'completato',
        metadati: response.data
      });

      return immagineRecord;
    } catch (error) {
      console.error('Errore nella generazione dell\'immagine:', error);
      
      // Aggiorna lo stato in caso di errore
      if (immagineRecord) {
        await immagineRecord.update({
          stato: 'errore',
          metadati: { error: error.message }
        });
      }
      
      throw error;
    }
  }

  creaPromptCreatura(creature) {
    // Costruisce un prompt dettagliato basato sulle caratteristiche della creatura
    const basePrompt = `fantasy creature, ${creature.name}, ${creature.tipo}`;
    
    // Aggiunge dettagli basati sulla razza
    const dettagliRazza = {
      'Elfi': 'elegant, ethereal, magical',
      'Nani': 'sturdy, earthen, crafted',
      'Umani': 'balanced, versatile, skilled',
      'Orchi': 'powerful, primal, fierce'
    }[creature.race] || '';

    // Aggiunge dettagli basati sulle statistiche
    const stats = creature.statistiche;
    const dettagliStats = [
      stats.attacco > 5 ? 'powerful weapons' : '',
      stats.difesa > 5 ? 'heavy armor' : '',
      stats.velocita > 5 ? 'swift movement' : '',
      stats.mana > 5 ? 'magical aura' : ''
    ].filter(Boolean).join(', ');

    return `${basePrompt}, ${dettagliRazza}, ${dettagliStats}, high quality, detailed, fantasy art style`;
  }

  async getImmaginiCreatura(creatureId) {
    return await CreatureImage.findAll({
      where: { creatureId },
      order: [['dataGenerazione', 'DESC']]
    });
  }
}

module.exports = new AIImageService();