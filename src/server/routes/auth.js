import express from 'express';
import bcrypt from 'bcryptjs';
import { authenticateUser } from '../config/auth.js';
import Player from '../models/Player.js';
import ResourceService from '../services/ResourceService.js';
import { Op } from 'sequelize';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const authResult = await authenticateUser(username, password);
    
    if (!authResult) {
      return res.status(401).json({ message: 'Username o password non validi' });
    }

    res.json(authResult);
  } catch (error) {
    console.error('Errore durante il login:', error);
    res.status(500).json({ message: 'Errore del server durante il login' });
  }
});

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Validazione input
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email e password sono richiesti' });
    }

    // Verifica se l'utente esiste già
    const existingUser = await Player.findOne({
      where: {
        [Op.or]: [
          { username: username },
          { email: email }
        ]
      }
    });

    if (existingUser) {
      return res.status(409).json({ message: 'Username o email già esistenti' });
    }

    // Hash della password
    const saltRounds = 10;
    const password_hash = bcrypt.hashSync(password, saltRounds);

    // Crea il nuovo utente con race_id 12 ("Nessuna Razza" - placeholder)
    const newUser = await Player.create({
      username,
      email,
      password_hash,
      race_id: 12
    });

    // Inizializza le risorse del giocatore
    await ResourceService.initializePlayerResources(newUser.id);

    res.status(201).json({
      success: true,
      message: 'Utente registrato con successo',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        race_id: newUser.race_id
      }
    });
  } catch (error) {
    console.error('Errore durante la registrazione:', error);
    res.status(500).json({ message: 'Errore del server durante la registrazione' });
  }
});

export default router;