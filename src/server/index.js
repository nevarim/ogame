import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import sequelize from './config/database.js';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import { initializeDatabase } from './config/initDb.js';

// Importazione di tutti i modelli
import Player from './models/Player.js';
import Building from './models/Building.js';
import Resource from './models/Resource.js';
import Race from './models/Race.js';
import Research from './models/Research.js';
import Troop from './models/Troop.js';
import PlayerResource from './models/PlayerResource.js';
import MagicalBeast from './models/MagicalBeast.js';
import PlayerMagicalBeast from './models/PlayerMagicalBeast.js';
import PlayerTroop from './models/PlayerTroop.js';
import PlayerResearch from './models/PlayerResearch.js';
import PlayerBuilding from './models/PlayerBuilding.js';

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3001'],
  methods: ['GET', 'POST']
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
import resourceRoutes from './routes/resourceRoutes.js';
app.use('/api/resources', resourceRoutes);

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3001'],
    methods: ['GET', 'POST']
  }
});

// Inizializzazione del database senza sincronizzazione automatica
initializeDatabase()
  .then(() => {
    console.log('Database inizializzato con successo');
  })
  .catch(err => {
    console.error('Errore durante l\'inizializzazione del database:', err);
  });

// Definizione delle relazioni tra i modelli
Object.values(sequelize.models).forEach(model => {
  if (typeof model.associate === 'function') {
    model.associate(sequelize.models);
  }
});

// Gestione delle connessioni WebSocket
io.on('connection', (socket) => {
  console.log('Nuovo client connesso');

  // Invia aggiornamenti dello stato del gioco solo quando ci sono cambiamenti effettivi
  const gameInterval = setInterval(async () => {
    try {
      const playerResources = await PlayerResource.findAll({
        include: [{
          model: Resource,
          as: 'resource',
          attributes: ['name', 'type', 'imageUrl']
        }]
      });

      if (playerResources && playerResources.length > 0) {
        socket.emit('gameUpdate', {
          resources: playerResources.map(pr => {
            if (!pr.resource) {
              console.warn(`Risorsa non trovata per PlayerResource ID: ${pr.id}`);
              return null;
            }
            return {
              id: pr.id,
              resource: {
                name: pr.resource.name,
                type: pr.resource.type,
                imageUrl: pr.resource.imageUrl
              },
              quantity: pr.quantity
            };
          }).filter(Boolean),
          buildings: [],
          troops: [],
          research: []
        });
      }
    } catch (error) {
      console.error('Errore durante l\'aggiornamento del gioco:', error);
    }
  }, 5000);

  socket.on('disconnect', () => {
    clearInterval(gameInterval);
    console.log('Client disconnesso');
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server in ascolto sulla porta ${PORT}`);
});