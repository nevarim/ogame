const sequelize = require('./database');
const Resource = require('../models/Resource');
const fs = require('fs');
const path = require('path');

async function initializeResources() {
  try {
    // Verifica se le risorse sono già state inizializzate
    const existingResources = await Resource.findAll();
    if (existingResources.length > 0) {
      console.log('Le risorse sono già state inizializzate');
      return;
    }

    // Leggi il file SQL
    const sqlPath = path.join(__dirname, 'inserts', 'init_resources.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // Esegui lo script SQL
    await sequelize.query(sqlContent, {
      type: sequelize.QueryTypes.INSERT
    });
    
    console.log('Risorse inizializzate con successo dal file SQL');
  } catch (error) {
    console.error('Errore durante l\'inizializzazione delle risorse:', error);
    throw error;
  }
}

module.exports = initializeResources;
// Leggi il file SQL
const sqlPath = path.join(__dirname, 'inserts', 'init_resources.sql');
const sqlContent = fs.readFileSync(sqlPath, 'utf8');

// Esegui lo script SQL
await sequelize.query(sqlContent, {
  type: sequelize.QueryTypes.INSERT
});
console.log('Risorse inizializzate con successo dal file SQL');