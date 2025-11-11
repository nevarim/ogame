import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import resourceRoutes from './routes/resourceRoutes.js';
import troopRoutes from './routes/troopRoutes.js';
import authRoutes from './routes/auth.js';
import raceRoutes from './routes/races.js';
import constructionQueueRoutes from './routes/constructionQueueRoutes.js';
import troopTrainingQueueRoutes from './routes/troopTrainingQueueRoutes.js';
import researchRoutes from './routes/researchRoutes.js';
import marketRoutes from './routes/marketRoutes.js';
import mercenaryTroopRoutes from './routes/mercenaryTroopRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rotte
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/troops', troopRoutes);
app.use('/api/races', raceRoutes);
app.use('/api/construction-queue', constructionQueueRoutes);
app.use('/api/troop-training-queue', troopTrainingQueueRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/mercenary-troops', mercenaryTroopRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);

// Gestione errori 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint non trovato'
  });
});

// Gestione errori globale
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Errore interno del server'
  });
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Server in esecuzione sulla porta ${PORT}`);
});

export default app;