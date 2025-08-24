const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const resourceRoutes = require('./routes/resourceRoutes');
const troopRoutes = require('./routes/troopRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rotte
app.use('/api/resources', resourceRoutes);
app.use('/api/troops', troopRoutes);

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

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server in esecuzione sulla porta ${PORT}`);
});

module.exports = app;