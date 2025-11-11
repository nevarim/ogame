import { MarketOffer, MarketTransaction, Player, Resource, Troop, MagicalBeast } from '../models/index.js';
import { sequelize } from '../config/database.js';
import { Op } from 'sequelize';

class MarketService {
  // Pulisce le offerte scadute
  static async cleanupExpiredOffers() {
    const transaction = await sequelize.transaction();
    
    try {
      console.log('Avvio pulizia offerte scadute...');
      
      // Trova tutte le offerte scadute
      const expiredOffers = await MarketOffer.findAll({
        where: {
          status: 'active',
          expires_at: {
            [Op.lt]: new Date()
          }
        },
        transaction
      });
      
      console.log(`Trovate ${expiredOffers.length} offerte scadute`);
      
      // Per ogni offerta scaduta, rilascia le risorse riservate
      for (const offer of expiredOffers) {
        await this.releaseReservedResources(offer, transaction);
        await offer.update({ status: 'expired' }, { transaction });
      }
      
      await transaction.commit();
      console.log(`Pulizia completata: ${expiredOffers.length} offerte marcate come scadute`);
      
      return expiredOffers.length;
    } catch (error) {
      await transaction.rollback();
      console.error('Errore durante la pulizia delle offerte scadute:', error);
      throw error;
    }
  }
  
  // Calcola statistiche del mercato
  static async getMarketStatistics() {
    try {
      const stats = await Promise.all([
        // Offerte attive
        MarketOffer.count({
          where: { status: 'active' }
        }),
        
        // Offerte completate oggi
        MarketOffer.count({
          where: {
            status: 'completed',
            completed_at: {
              [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        }),
        
        // Transazioni completate oggi
        MarketTransaction.count({
          where: {
            status: 'completed',
            completed_at: {
              [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        }),
        
        // Volume di scambi per tipo
        MarketTransaction.findAll({
          attributes: [
            'transaction_type',
            [sequelize.fn('COUNT', sequelize.col('id')), 'count']
          ],
          where: {
            status: 'completed',
            completed_at: {
              [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 7))
            }
          },
          group: ['transaction_type']
        })
      ]);
      
      return {
        activeOffers: stats[0],
        completedTodayOffers: stats[1],
        completedTodayTransactions: stats[2],
        weeklyVolumeByType: stats[3]
      };
    } catch (error) {
      console.error('Errore nel calcolo delle statistiche del mercato:', error);
      throw error;
    }
  }
  
  // Ottieni le offerte più popolari
  static async getPopularOffers(limit = 10) {
    try {
      return await MarketOffer.findAll({
        where: {
          status: 'active',
          [Op.or]: [
            { expires_at: null },
            { expires_at: { [Op.gt]: new Date() } }
          ]
        },
        include: [
          {
            model: Player,
            as: 'seller',
            attributes: ['id', 'username']
          },
          {
            model: Resource,
            as: 'offeredResource',
            attributes: ['id', 'name', 'type']
          },
          {
            model: Resource,
            as: 'requestedResource',
            attributes: ['id', 'name', 'type']
          }
        ],
        order: [['created_at', 'DESC']],
        limit
      });
    } catch (error) {
      console.error('Errore nel recupero delle offerte popolari:', error);
      throw error;
    }
  }
  
  // Cerca offerte compatibili per un giocatore
  static async findCompatibleOffers(playerId, playerResources) {
    try {
      const compatibleOffers = [];
      
      // Trova offerte dove il giocatore ha le risorse richieste
      for (const resource of playerResources) {
        const offers = await MarketOffer.findAll({
          where: {
            status: 'active',
            seller_id: { [Op.ne]: playerId },
            requested_resource_id: resource.resource_id,
            requested_quantity: { [Op.lte]: resource.quantita },
            [Op.or]: [
              { expires_at: null },
              { expires_at: { [Op.gt]: new Date() } }
            ]
          },
          include: [
            {
              model: Player,
              as: 'seller',
              attributes: ['id', 'username']
            },
            {
              model: Resource,
              as: 'offeredResource',
              attributes: ['id', 'name', 'type']
            },
            {
              model: Resource,
              as: 'requestedResource',
              attributes: ['id', 'name', 'type']
            }
          ],
          limit: 5
        });
        
        compatibleOffers.push(...offers);
      }
      
      // Rimuovi duplicati e ordina per data di creazione
      const uniqueOffers = compatibleOffers.filter((offer, index, self) => 
        index === self.findIndex(o => o.id === offer.id)
      );
      
      return uniqueOffers.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } catch (error) {
      console.error('Errore nella ricerca di offerte compatibili:', error);
      throw error;
    }
  }
  
  // Calcola il valore stimato di un'offerta
  static calculateOfferValue(offer) {
    let offeredValue = 0;
    let requestedValue = 0;
    
    // Valori base delle risorse (da configurare in base al gioco)
    const resourceValues = {
      1: 1.0,   // Oro
      2: 0.8,   // Legno
      3: 0.9,   // Pietra
      4: 1.2,   // Ferro
      5: 2.0,   // Gemme
      6: 1.5    // Cibo
    };
    
    // Calcola valore offerto
    if (offer.offered_resource_id && offer.offered_quantity) {
      const baseValue = resourceValues[offer.offered_resource_id] || 1.0;
      offeredValue += offer.offered_quantity * baseValue;
    }
    
    // Calcola valore richiesto
    if (offer.requested_resource_id && offer.requested_quantity) {
      const baseValue = resourceValues[offer.requested_resource_id] || 1.0;
      requestedValue += offer.requested_quantity * baseValue;
    }
    
    // Calcola il rapporto di convenienza
    const ratio = requestedValue > 0 ? offeredValue / requestedValue : 0;
    
    return {
      offeredValue,
      requestedValue,
      ratio,
      isGoodDeal: ratio > 1.1 // Considerato un buon affare se il rapporto è > 1.1
    };
  }
  
  // Rilascia le risorse riservate (helper function)
  static async releaseReservedResources(offer, transaction) {
    const { PlayerResource, PlayerTroop, PlayerMagicalBeast } = await import('../models/index.js');
    
    if (offer.offered_resource_id && offer.offered_quantity) {
      await PlayerResource.increment('quantita', {
        by: offer.offered_quantity,
        where: {
          player_id: offer.seller_id,
          resource_id: offer.offered_resource_id
        },
        transaction
      });
    }
    
    if (offer.offered_troop_id && offer.offered_troop_quantity) {
      await PlayerTroop.increment('quantity', {
        by: offer.offered_troop_quantity,
        where: {
          player_id: offer.seller_id,
          troop_id: offer.offered_troop_id
        },
        transaction
      });
    }
    
    if (offer.offered_beast_id && offer.offered_beast_quantity) {
      await PlayerMagicalBeast.increment('quantity', {
        by: offer.offered_beast_quantity,
        where: {
          player_id: offer.seller_id,
          beast_id: offer.offered_beast_id
        },
        transaction
      });
    }
  }
  
  // Avvia il processo di pulizia automatica
  static startCleanupScheduler() {
    // Pulisce le offerte scadute ogni 30 minuti
    setInterval(async () => {
      try {
        await this.cleanupExpiredOffers();
      } catch (error) {
        console.error('Errore durante la pulizia automatica:', error);
      }
    }, 30 * 60 * 1000); // 30 minuti
    
    console.log('Scheduler di pulizia del mercato avviato (ogni 30 minuti)');
  }
}

export default MarketService;