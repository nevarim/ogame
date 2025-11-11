import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { sequelize } from './config/database.js';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import raceRoutes from './routes/races.js';
import initializeDatabase from './config/initDb.js';

// Importazione di tutti i modelli
// Import models to ensure they are loaded
import './models/index.js';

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
app.use('/api/races', raceRoutes);
import resourceRoutes from './routes/resourceRoutes.js';
app.use('/api/resources', resourceRoutes);
import buildingRoutes from './routes/buildingRoutes.js';
import constructionQueueRoutes from './routes/constructionQueueRoutes.js';
import buildingBonusRoutes from './routes/buildingBonusRoutes.js';
import troopRoutes from './routes/troopRoutes.js';
import troopTrainingQueueRoutes from './routes/troopTrainingQueueRoutes.js';
import magicalBeastRoutes from './routes/magicalBeastRoutes.js';
import cityRoutes from './routes/cities.js';
import researchRoutes from './routes/researchRoutes.js';
import mercenaryTroopRoutes from './routes/mercenaryTroopRoutes.js';
import combatRoutes from './routes/combatRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import territoryRoutes from './routes/territories.js';
import adminRoutes from './routes/adminRoutes.js';
import allianceRoutes from './routes/allianceRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import userRoutes from './routes/userRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
app.use('/api/buildings', buildingRoutes);
app.use('/api/construction-queue', constructionQueueRoutes);
app.use('/api/building-bonus', buildingBonusRoutes);
app.use('/api/troops', troopRoutes);
app.use('/api/troop-training-queue', troopTrainingQueueRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/magical-beasts', magicalBeastRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/mercenary-troops', mercenaryTroopRoutes);
app.use('/api/combat', combatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/territories', territoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/alliances', allianceRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/user', userRoutes);
app.use('/api/achievements', achievementRoutes);

// Importa il game loop service
import gameLoopService from './services/gameLoopService.js';
// Importa il WebSocket server
import websocketServer from './websocket/websocketServer.js';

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
    
    // Avvia il game loop dopo l'inizializzazione del database
    gameLoopService.start();
    console.log('Game loop service avviato');
    
    // Inizializza il WebSocket server
    websocketServer.init(httpServer);
    console.log('WebSocket server inizializzato');
  })
  .catch(err => {
    console.error('Errore durante l\'inizializzazione del database:', err);
  });

// Models and associations are handled in models/index.js

// Integrazione con il game loop per le notifiche
gameLoopService.on('resourceUpdate', (userId, resources) => {
  websocketServer.sendResourceUpdate(userId, resources);
});

gameLoopService.on('buildingComplete', (userId, building) => {
  websocketServer.sendBuildingComplete(userId, building);
});

gameLoopService.on('troopComplete', (userId, troop) => {
  websocketServer.sendTroopComplete(userId, troop);
});

gameLoopService.on('researchComplete', (userId, research) => {
  websocketServer.sendResearchComplete(userId, research);
});

// Mantieni Socket.IO per compatibilità con il codice esistente
io.on('connection', (socket) => {
  console.log('Socket.IO client connesso (legacy)');
  
  socket.on('disconnect', () => {
    console.log('Socket.IO client disconnesso');
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server in ascolto sulla porta ${PORT}`);
});