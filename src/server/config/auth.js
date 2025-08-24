import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Player from '../models/Player.js';
import ResourceService from '../services/ResourceService.js';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET;

// Middleware per verificare il token JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(403).json({ message: 'Token non fornito' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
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
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      is_Admin: user.is_Admin
    }
  };
};

export { verifyToken, authenticateUser };