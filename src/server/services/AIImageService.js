import axios from 'axios';
import CreatureImage from '../models/CreatureImage.js';
import 'dotenv/config';

class AIImageService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.openaiBaseUrl = 'https://api.openai.com/v1';
  }

  // Metodo principale per generare immagini con DALL-E
  async generateImage(prompt, options = {}) {
    try {
      const {
        size = '1024x1024',
        quality = 'standard',
        style = 'vivid',
        n = 1
      } = options;

      const response = await axios.post(`${this.openaiBaseUrl}/images/generations`, {
        model: 'dall-e-3',
        prompt,
        size,
        quality,
        style,
        n
      }, {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data && response.data.data && response.data.data.length > 0) {
        return {
          success: true,
          imageUrl: response.data.data[0].url,
          revisedPrompt: response.data.data[0].revised_prompt
        };
      }

      return {
        success: false,
        error: 'Nessuna immagine generata'
      };
    } catch (error) {
      console.error('Errore nella generazione immagine DALL-E:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  async generaImmagineCreatura(creature, parametri = {}) {
    try {
      // Crea un prompt basato sulle caratteristiche della creatura
      const prompt = this.creaPromptCreatura(creature);

      // Crea un record iniziale nel database
      const immagineRecord = await CreatureImage.create({
        creatureId: creature.id,
        promptUsato: prompt,
        modelloIA: 'dall-e-3',
        parametriGenerazione: parametri,
        stato: 'in_generazione'
      });

      // Usa il nuovo metodo generateImage con DALL-E
      const imageResult = await this.generateImage(prompt, {
        size: parametri.size || '1024x1024',
        quality: parametri.quality || 'standard',
        style: parametri.style || 'vivid'
      });

      if (imageResult.success) {
        // Aggiorna il record con l'URL dell'immagine generata
        await immagineRecord.update({
          imageUrl: imageResult.imageUrl,
          stato: 'completato',
          metadati: {
            revisedPrompt: imageResult.revisedPrompt,
            originalPrompt: prompt
          }
        });
        return immagineRecord;
      } else {
        // Aggiorna lo stato in caso di errore
         await immagineRecord.update({
           stato: 'errore',
           metadati: { error: imageResult.error }
         });
         throw new Error(imageResult.error);
       }
     } catch (error) {
       console.error('Errore nella generazione dell\'immagine:', error);
       
       // Aggiorna lo stato in caso di errore se il record esiste
       if (typeof immagineRecord !== 'undefined') {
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

export default new AIImageService();