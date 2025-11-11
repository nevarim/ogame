import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Player from '../models/Player.js';
import ResourceService from '../services/ResourceService.js';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET;

// Middleware per verificare il token JWT
const verifyToken = async (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'Token non fornito' });
  }

  console.log('JWT_SECRET:', JWT_SECRET);
  console.log('Token ricevuto:', token);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('Token decodificato:', decoded);
    
    // Recupera race_id dal database
    const user = await Player.findByPk(decoded.id, {
      attributes: ['id', 'username', 'race_id', 'is_Admin']
    });
    
    if (!user) {
      return res.status(401).json({ message: 'Utente non trovato' });
    }
    
    req.user = {
      id: user.id,
      username: user.username,
      race_id: user.race_id,
      is_Admin: user.is_Admin
    };
    
    next();
  } catch (err) {
    console.log('Errore verifica token:', err.message);
    return res.status(401).json({ message: 'Token non valido' });
  }
};

// Funzione per autenticare l'utente
const authenticateUser = async (username, password) => {
  const user = await Player.findOne({ where: { username } });
  
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return null;
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, is_Admin: user.is_Admin },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  // Inizializza le risorse del giocatore se necessario
  await ResourceService.initializePlayerResources(user.id);

  return {
    token,
    player: {
      id: user.id,
      username: user.username,
      email: user.email,
      race_id: user.race_id,
      is_Admin: user.is_Admin
    }
  };
};

// Middleware per verificare che l'utente sia admin
const verifyAdmin = async (req, res, next) => {
  // Prima verifica il token
  await verifyToken(req, res, () => {
    // Poi verifica se è admin
    if (!req.user || !req.user.is_Admin) {
      return res.status(403).json({ message: 'Accesso negato. Privilegi di amministratore richiesti.' });
    }
    next();
  });
};

export { verifyToken, authenticateUser, verifyAdmin };