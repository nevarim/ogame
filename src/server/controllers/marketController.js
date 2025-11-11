import { MarketOffer, MarketTransaction, Player, Resource, Troop, MagicalBeast, PlayerResource, PlayerTroop, PlayerMagicalBeast } from '../models/index.js';
import { sequelize } from '../config/database.js';
import { Op } from 'sequelize';
import MarketService from '../services/marketService.js';

class MarketController {
  // Ottieni tutte le offerte attive del mercato
  static async getMarketOffers(req, res) {
    try {
      const { page = 1, limit = 20, type, resource_id, troop_id, beast_id } = req.query;
      const offset = (page - 1) * limit;
      
      const whereClause = {
        status: 'active',
        seller_id: { [Op.ne]: req.user.id }, // Escludi le proprie offerte
        [Op.or]: [
          { expires_at: null },
          { expires_at: { [Op.gt]: new Date() } }
        ]
      };
      
      // Filtri opzionali
      if (type) whereClause.offer_type = type;
      if (resource_id) whereClause.offered_resource_id = resource_id;
      if (troop_id) whereClause.offered_troop_id = troop_id;
      if (beast_id) whereClause.offered_beast_id = beast_id;
      
      const offers = await MarketOffer.findAndCountAll({
        where: whereClause,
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
          },
          {
            model: Troop,
            as: 'offeredTroop',
            attributes: ['id', 'name', 'tipo']
          },
          {
            model: Troop,
            as: 'requestedTroop',
            attributes: ['id', 'name', 'tipo']
          },
          {
            model: MagicalBeast,
            as: 'offeredBeast',
            attributes: ['id', 'name', 'tipo']
          },
          {
            model: MagicalBeast,
            as: 'requestedBeast',
            attributes: ['id', 'name', 'tipo']
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });
      
      // Calcola il valore stimato per ogni offerta
      const offersWithValue = offers.rows.map(offer => {
        const value = MarketService.calculateOfferValue(offer);
        return {
          ...offer.toJSON(),
          estimatedValue: value
        };
      });
      
      res.json({
        success: true,
        offers: offersWithValue,
        totalCount: offers.count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(offers.count / limit)
      });
    } catch (error) {
      console.error('Errore nel recupero delle offerte del mercato:', error);
      res.status(500).json({ success: false, message: 'Errore del server' });
    }
  }
  
  // Ottieni le proprie offerte
  static async getMyOffers(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const offset = (page - 1) * limit;
      
      const whereClause = {
        seller_id: req.user.id
      };
      
      if (status) whereClause.status = status;
      
      const offers = await MarketOffer.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Resource,
            as: 'offeredResource',
            attributes: ['id', 'name', 'type']
          },
          {
            model: Resource,
            as: 'requestedResource',
            attributes: ['id', 'name', 'type']
          },
          {
            model: Troop,
            as: 'offeredTroop',
            attributes: ['id', 'name', 'tipo']
          },
          {
            model: Troop,
            as: 'requestedTroop',
            attributes: ['id', 'name', 'tipo']
          },
          {
            model: MagicalBeast,
            as: 'offeredBeast',
            attributes: ['id', 'name', 'tipo']
          },
          {
            model: MagicalBeast,
            as: 'requestedBeast',
            attributes: ['id', 'name', 'tipo']
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });
      
      res.json({
        offers: offers.rows,
        totalCount: offers.count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(offers.count / limit)
      });
    } catch (error) {
      console.error('Errore nel recupero delle proprie offerte:', error);
      res.status(500).json({ message: 'Errore del server' });
    }
  }
  
  // Crea una nuova offerta
  static async createOffer(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const {
        offer_type,
        offered_resource_id,
        offered_quantity,
        offered_troop_id,
        offered_troop_quantity,
        offered_beast_id,
        offered_beast_quantity,
        requested_resource_id,
        requested_quantity,
        requested_troop_id,
        requested_troop_quantity,
        requested_beast_id,
        requested_beast_quantity,
        expires_in_hours,
        description
      } = req.body;
      
      // Validazione dei dati
      if (!offer_type || !['resource', 'troop', 'magical_beast'].includes(offer_type)) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Tipo di offerta non valido' });
      }
      
      // Verifica che il giocatore abbia le risorse/truppe/bestie da offrire
      const hasResources = await this.verifyPlayerResources(req.user.id, {
        offer_type,
        offered_resource_id,
        offered_quantity,
        offered_troop_id,
        offered_troop_quantity,
        offered_beast_id,
        offered_beast_quantity
      }, transaction);
      
      if (!hasResources.success) {
        await transaction.rollback();
        return res.status(400).json({ message: hasResources.message });
      }
      
      // Calcola la data di scadenza
      let expires_at = null;
      if (expires_in_hours) {
        expires_at = new Date();
        expires_at.setHours(expires_at.getHours() + parseInt(expires_in_hours));
      }
      
      // Crea l'offerta
      const offer = await MarketOffer.create({
        seller_id: req.user.id,
        offer_type,
        offered_resource_id,
        offered_quantity,
        offered_troop_id,
        offered_troop_quantity,
        offered_beast_id,
        offered_beast_quantity,
        requested_resource_id,
        requested_quantity,
        requested_troop_id,
        requested_troop_quantity,
        requested_beast_id,
        requested_beast_quantity,
        expires_at,
        description
      }, { transaction });
      
      // Riserva le risorse/truppe/bestie offerte
      await this.reservePlayerResources(req.user.id, {
        offer_type,
        offered_resource_id,
        offered_quantity,
        offered_troop_id,
        offered_troop_quantity,
        offered_beast_id,
        offered_beast_quantity
      }, transaction);
      
      await transaction.commit();
      
      res.status(201).json({
        message: 'Offerta creata con successo',
        offer
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nella creazione dell\'offerta:', error);
      res.status(500).json({ message: 'Errore del server' });
    }
  }
  
  // Accetta un'offerta
  static async acceptOffer(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { offerId } = req.params;
      
      // Trova l'offerta
      const offer = await MarketOffer.findByPk(offerId, {
        include: [
          { model: Player, as: 'seller', attributes: ['id', 'username'] }
        ],
        transaction
      });
      
      if (!offer) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Offerta non trovata' });
      }
      
      if (offer.status !== 'active') {
        await transaction.rollback();
        return res.status(400).json({ message: 'Offerta non più disponibile' });
      }
      
      if (offer.seller_id === req.user.id) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Non puoi accettare la tua stessa offerta' });
      }
      
      // Verifica scadenza
      if (offer.expires_at && new Date() > offer.expires_at) {
        await offer.update({ status: 'expired' }, { transaction });
        await transaction.rollback();
        return res.status(400).json({ message: 'Offerta scaduta' });
      }
      
      // Verifica che il compratore abbia le risorse richieste
      const hasRequestedResources = await this.verifyPlayerResources(req.user.id, {
        offer_type: offer.offer_type,
        offered_resource_id: offer.requested_resource_id,
        offered_quantity: offer.requested_quantity,
        offered_troop_id: offer.requested_troop_id,
        offered_troop_quantity: offer.requested_troop_quantity,
        offered_beast_id: offer.requested_beast_id,
        offered_beast_quantity: offer.requested_beast_quantity
      }, transaction);
      
      if (!hasRequestedResources.success) {
        await transaction.rollback();
        return res.status(400).json({ message: `Non hai abbastanza risorse: ${hasRequestedResources.message}` });
      }
      
      // Esegui lo scambio
      await this.executeTradeExchange(offer, req.user.id, transaction);
      
      // Aggiorna l'offerta
      await offer.update({
        status: 'completed',
        buyer_id: req.user.id,
        completed_at: new Date()
      }, { transaction });
      
      // Crea la transazione
      await MarketTransaction.create({
        offer_id: offer.id,
        seller_id: offer.seller_id,
        buyer_id: req.user.id,
        transaction_type: offer.offer_type,
        exchanged_items: {
          offered: {
            resource_id: offer.offered_resource_id,
            quantity: offer.offered_quantity,
            troop_id: offer.offered_troop_id,
            troop_quantity: offer.offered_troop_quantity,
            beast_id: offer.offered_beast_id,
            beast_quantity: offer.offered_beast_quantity
          },
          requested: {
            resource_id: offer.requested_resource_id,
            quantity: offer.requested_quantity,
            troop_id: offer.requested_troop_id,
            troop_quantity: offer.requested_troop_quantity,
            beast_id: offer.requested_beast_id,
            beast_quantity: offer.requested_beast_quantity
          }
        },
        status: 'completed',
        completed_at: new Date()
      }, { transaction });
      
      await transaction.commit();
      
      res.json({
        message: 'Scambio completato con successo',
        transaction_id: offer.id
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nell\'accettazione dell\'offerta:', error);
      res.status(500).json({ message: 'Errore del server' });
    }
  }
  
  // Cancella un'offerta
  static async cancelOffer(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { offerId } = req.params;
      
      const offer = await MarketOffer.findByPk(offerId, { transaction });
      
      if (!offer) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Offerta non trovata' });
      }
      
      if (offer.seller_id !== req.user.id) {
        await transaction.rollback();
        return res.status(403).json({ message: 'Non autorizzato a cancellare questa offerta' });
      }
      
      if (offer.status !== 'active') {
        await transaction.rollback();
        return res.status(400).json({ message: 'Offerta non può essere cancellata' });
      }
      
      // Rilascia le risorse riservate
      await this.releaseReservedResources(offer, transaction);
      
      // Aggiorna lo status
      await offer.update({ status: 'cancelled' }, { transaction });
      
      await transaction.commit();
      
      res.json({ message: 'Offerta cancellata con successo' });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nella cancellazione dell\'offerta:', error);
      res.status(500).json({ message: 'Errore del server' });
    }
  }
  
  // Funzioni helper
  static async verifyPlayerResources(playerId, resources, transaction) {
    try {
      if (resources.offered_resource_id && resources.offered_quantity) {
        const playerResource = await PlayerResource.findOne({
          where: {
            player_id: playerId,
            resource_id: resources.offered_resource_id
          },
          transaction
        });
        
        if (!playerResource || playerResource.quantita < resources.offered_quantity) {
          return { success: false, message: 'Risorse insufficienti' };
        }
      }
      
      if (resources.offered_troop_id && resources.offered_troop_quantity) {
        const playerTroop = await PlayerTroop.findOne({
          where: {
            player_id: playerId,
            troop_id: resources.offered_troop_id
          },
          transaction
        });
        
        if (!playerTroop || playerTroop.quantity < resources.offered_troop_quantity) {
          return { success: false, message: 'Truppe insufficienti' };
        }
      }
      
      if (resources.offered_beast_id && resources.offered_beast_quantity) {
        const playerBeast = await PlayerMagicalBeast.findOne({
          where: {
            player_id: playerId,
            beast_id: resources.offered_beast_id
          },
          transaction
        });
        
        if (!playerBeast || playerBeast.quantity < resources.offered_beast_quantity) {
          return { success: false, message: 'Bestie magiche insufficienti' };
        }
      }
      
      return { success: true };
    } catch (error) {
      console.error('Errore nella verifica delle risorse:', error);
      return { success: false, message: 'Errore nella verifica delle risorse' };
    }
  }
  
  static async reservePlayerResources(playerId, resources, transaction) {
    // Per ora, semplicemente riduciamo le quantità disponibili
    // In futuro si potrebbe implementare un sistema di "riserva" più sofisticato
    
    if (resources.offered_resource_id && resources.offered_quantity) {
      await PlayerResource.decrement('quantita', {
        by: resources.offered_quantity,
        where: {
          player_id: playerId,
          resource_id: resources.offered_resource_id
        },
        transaction
      });
    }
    
    if (resources.offered_troop_id && resources.offered_troop_quantity) {
      await PlayerTroop.decrement('quantity', {
        by: resources.offered_troop_quantity,
        where: {
          player_id: playerId,
          troop_id: resources.offered_troop_id
        },
        transaction
      });
    }
    
    if (resources.offered_beast_id && resources.offered_beast_quantity) {
      await PlayerMagicalBeast.decrement('quantity', {
        by: resources.offered_beast_quantity,
        where: {
          player_id: playerId,
          beast_id: resources.offered_beast_id
        },
        transaction
      });
    }
  }
  
  static async releaseReservedResources(offer, transaction) {
    // Rilascia le risorse riservate quando un'offerta viene cancellata
    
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
  
  static async executeTradeExchange(offer, buyerId, transaction) {
    // Trasferisci ciò che il venditore offre al compratore
    if (offer.offered_resource_id && offer.offered_quantity) {
      await PlayerResource.increment('quantita', {
        by: offer.offered_quantity,
        where: {
          player_id: buyerId,
          resource_id: offer.offered_resource_id
        },
        transaction
      });
    }
    
    if (offer.offered_troop_id && offer.offered_troop_quantity) {
      const [playerTroop] = await PlayerTroop.findOrCreate({
        where: {
          player_id: buyerId,
          troop_id: offer.offered_troop_id
        },
        defaults: { quantity: 0 },
        transaction
      });
      
      await playerTroop.increment('quantity', {
        by: offer.offered_troop_quantity,
        transaction
      });
    }
    
    if (offer.offered_beast_id && offer.offered_beast_quantity) {
      const [playerBeast] = await PlayerMagicalBeast.findOrCreate({
        where: {
          player_id: buyerId,
          beast_id: offer.offered_beast_id
        },
        defaults: { quantity: 0 },
        transaction
      });
      
      await playerBeast.increment('quantity', {
        by: offer.offered_beast_quantity,
        transaction
      });
    }
    
    // Trasferisci ciò che il compratore offre al venditore
    if (offer.requested_resource_id && offer.requested_quantity) {
      await PlayerResource.decrement('quantita', {
        by: offer.requested_quantity,
        where: {
          player_id: buyerId,
          resource_id: offer.requested_resource_id
        },
        transaction
      });
      
      await PlayerResource.increment('quantita', {
        by: offer.requested_quantity,
        where: {
          player_id: offer.seller_id,
          resource_id: offer.requested_resource_id
        },
        transaction
      });
    }
    
    if (offer.requested_troop_id && offer.requested_troop_quantity) {
      await PlayerTroop.decrement('quantity', {
        by: offer.requested_troop_quantity,
        where: {
          player_id: buyerId,
          troop_id: offer.requested_troop_id
        },
        transaction
      });
      
      const [sellerTroop] = await PlayerTroop.findOrCreate({
        where: {
          player_id: offer.seller_id,
          troop_id: offer.requested_troop_id
        },
        defaults: { quantity: 0 },
        transaction
      });
      
      await sellerTroop.increment('quantity', {
        by: offer.requested_troop_quantity,
        transaction
      });
    }
    
    if (offer.requested_beast_id && offer.requested_beast_quantity) {
      await PlayerMagicalBeast.decrement('quantity', {
        by: offer.requested_beast_quantity,
        where: {
          player_id: buyerId,
          beast_id: offer.requested_beast_id
        },
        transaction
      });
      
      const [sellerBeast] = await PlayerMagicalBeast.findOrCreate({
        where: {
          player_id: offer.seller_id,
          beast_id: offer.requested_beast_id
        },
        defaults: { quantity: 0 },
        transaction
      });
      
      await sellerBeast.increment('quantity', {
        by: offer.requested_beast_quantity,
        transaction
      });
    }
  }
  
  // Ottieni statistiche del mercato
  static async getMarketStatistics(req, res) {
    try {
      const stats = await MarketService.getMarketStatistics();
      
      res.json({
        success: true,
        statistics: stats
      });
    } catch (error) {
      console.error('Errore nel recupero delle statistiche del mercato:', error);
      res.status(500).json({
        success: false,
        message: 'Errore del server'
      });
    }
  }
  
  // Ottieni offerte compatibili per il giocatore
  static async getCompatibleOffers(req, res) {
    try {
      const playerId = req.user.id;
      
      // Ottieni le risorse del giocatore
      const playerResources = await PlayerResource.findAll({
        where: { player_id: playerId },
        include: [{
          model: Resource,
          attributes: ['id', 'name', 'type']
        }]
      });
      
      const compatibleOffers = await MarketService.findCompatibleOffers(playerId, playerResources);
      
      // Calcola il valore stimato per ogni offerta
      const offersWithValue = compatibleOffers.map(offer => {
        const value = MarketService.calculateOfferValue(offer);
        return {
          ...offer.toJSON(),
          estimatedValue: value
        };
      });
      
      res.json({
        success: true,
        offers: offersWithValue
      });
    } catch (error) {
      console.error('Errore nel recupero delle offerte compatibili:', error);
      res.status(500).json({
        success: false,
        message: 'Errore del server'
      });
    }
  }
  
  // Ottieni offerte popolari
  static async getPopularOffers(req, res) {
    try {
      const { limit = 10 } = req.query;
      const popularOffers = await MarketService.getPopularOffers(parseInt(limit));
      
      // Calcola il valore stimato per ogni offerta
      const offersWithValue = popularOffers.map(offer => {
        const value = MarketService.calculateOfferValue(offer);
        return {
          ...offer.toJSON(),
          estimatedValue: value
        };
      });
      
      res.json({
        success: true,
        offers: offersWithValue
      });
    } catch (error) {
      console.error('Errore nel recupero delle offerte popolari:', error);
      res.status(500).json({
        success: false,
        message: 'Errore del server'
      });
    }
  }
  
  // Pulizia manuale delle offerte scadute
  static async cleanupExpiredOffers(req, res) {
    try {
      const cleanedCount = await MarketService.cleanupExpiredOffers();
      
      res.json({
        success: true,
        message: `Pulizia completata: ${cleanedCount} offerte scadute rimosse`,
        cleanedCount
      });
    } catch (error) {
      console.error('Errore nella pulizia delle offerte scadute:', error);
      res.status(500).json({
        success: false,
        message: 'Errore del server'
      });
    }
  }
}

export default MarketController;