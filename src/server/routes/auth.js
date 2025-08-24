const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../config/auth');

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

module.exports = router;