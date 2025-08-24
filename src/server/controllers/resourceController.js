const Resource = require('../models/Resource');
const PlayerResource = require('../models/PlayerResource');

const getResourcesMetadata = async (req, res) => {
  try {
    const resources = await Resource.findAll({
      attributes: [
        'id',
        'type',
        'name',
        'description',
        'imageUrl',
        'baseProduction',
        'productionMultiplier',
        'capacity',
        'storageMultiplier',
        'unlockLevel',
        'unlockRequirements',
        'metadata'
      ]
    });

    const formattedResources = resources.map(resource => ({
      id: resource.id,
      type: resource.type,
      name: resource.name,
      description: resource.description,
      imageUrl: resource.imageUrl,
      production: {
        base: resource.baseProduction,
        multiplier: resource.productionMultiplier
      },
      storage: {
        capacity: resource.capacity,
        multiplier: resource.storageMultiplier
      },
      requirements: {
        level: resource.unlockLevel,
        prerequisites: resource.unlockRequirements
      },
      metadata: resource.metadata
    }));

    res.json({
      success: true,
      data: formattedResources
    });
  } catch (error) {
    console.error('Errore nel recupero dei metadati delle risorse:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

const getPlayerResources = async (req, res) => {
  try {
    console.log('Richiesta ricevuta per getPlayerResources');
    console.log('Dati utente:', req.user);
    
    if (!req.user || !req.user.id) {
      console.error('Token non valido o mancante ID utente');
      return res.status(401).json({
        success: false,
        error: 'Autenticazione non valida - Token mancante o non valido',
        details: 'È necessario fornire un token di accesso valido'
      });
    }

    const player_id = req.user.id;
    console.log('ID giocatore estratto:', player_id);
    // Ottieni tutte le risorse disponibili nel gioco
    const allResources = await Resource.findAll();
    // Ottieni le risorse attuali del giocatore
    const playerResources = await PlayerResource.findAll({
      where: { player_id },
      include: [{
        model: Resource,
        as: 'resource',
        attributes: ['name', 'description', 'imageUrl', 'type']
      }]
    });
    // Verifica se mancano delle risorse al giocatore
    const playerResourceTypes = playerResources.map(pr => pr.resource?.type || null).filter(type => type !== null);
    const missingResources = allResources.filter(resource => 
      !playerResourceTypes.includes(resource.type)
    );
    // Crea le risorse mancanti per il giocatore
    if (missingResources.length > 0) {
      console.log(`Creazione di ${missingResources.length} risorse mancanti per il giocatore ${player_id}`);
      for (const resource of missingResources) {
        await PlayerResource.upsert({
          player_id,
          resource_id: resource.id,
          quantita: 0,
          produzione_oraria: resource.baseProduction,
          capacita_massima: resource.capacity,
          bonus_produzione: 0,
          ultimo_aggiornamento: new Date()
        });
      }
      // Ricarica le risorse del giocatore dopo aver aggiunto quelle mancanti
      const updatedPlayerResources = await PlayerResource.findAll({
        where: { player_id },
        include: [{
          model: Resource,
          as: 'resource',
          attributes: ['name', 'description', 'imageUrl', 'type']
        }]
      });
      playerResources.length = 0;
      playerResources.push(...updatedPlayerResources);
    }
    console.log('Risorse trovate:', playerResources.length);
    const formattedResources = playerResources.map(pr => ({
      id: pr.id,
      quantity: pr.quantita,
      production: pr.produzione_oraria,
      capacity: pr.capacita_massima,
      bonus: pr.bonus_produzione,
      last_update: pr.ultimo_aggiornamento,
      resource: {
        name: pr.resource?.name || 'Risorsa sconosciuta',
        description: pr.resource?.description || 'Nessuna descrizione disponibile',
        imageUrl: pr.resource?.imageUrl || '/images/unknown.svg',
        type: pr.resource?.type || 'unknown'
      }
    }));

    res.json({
      success: true,
      data: formattedResources
    });
  } catch (error) {
    console.error('Errore nel recupero delle risorse del giocatore:', error);
    res.status(500).json({
      success: false,
      error: 'Errore nel recupero delle risorse del giocatore',
      details: error.message || 'Errore interno durante il recupero delle risorse',
      errorType: error.name || 'UnknownError'
    });
  }
};

module.exports = {
  getResourcesMetadata,
  getPlayerResources
};