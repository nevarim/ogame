import express from 'express'
import bcrypt from 'bcrypt'
import db from '../config/database.js'
import authenticateToken from '../middleware/auth.js'
const router = express.Router()

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    
    // Get user basic info
    const userQuery = `
      SELECT 
        u.id,
        u.username,
        u.email,
        u.created_at,
        u.last_login,
        u.is_admin,
        u.is_active,
        r.name as race_name,
        r.description as race_description
      FROM users u
      LEFT JOIN races r ON u.race_id = r.id
      WHERE u.id = ?
    `
    
    const [userRows] = await db.execute(userQuery, [userId])
    
    if (userRows.length === 0) {
      return res.status(404).json({ message: 'Utente non trovato' })
    }
    
    const user = userRows[0]
    
    // Get user resources
    const resourcesQuery = `
      SELECT 
        r.name,
        r.description,
        pr.quantity
      FROM player_resources pr
      JOIN resources r ON pr.resource_id = r.id
      WHERE pr.player_id = ?
    `
    
    const [resourcesRows] = await db.execute(resourcesQuery, [userId])
    
    // Get user buildings count
    const buildingsQuery = `
      SELECT COUNT(*) as total_buildings
      FROM player_buildings
      WHERE player_id = ?
    `
    
    const [buildingsRows] = await db.execute(buildingsQuery, [userId])
    
    // Get user troops count
    const troopsQuery = `
      SELECT COUNT(*) as total_troops
      FROM player_troops
      WHERE player_id = ?
    `
    
    const [troopsRows] = await db.execute(troopsQuery, [userId])
    
    res.json({
      user: {
        ...user,
        password: undefined // Remove password from response
      },
      resources: resourcesRows,
      stats: {
        total_buildings: buildingsRows[0]?.total_buildings || 0,
        total_troops: troopsRows[0]?.total_troops || 0
      }
    })
    
  } catch (error) {
    console.error('Errore nel caricamento del profilo:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { username, email } = req.body
    
    // Validate input
    if (!username || !email) {
      return res.status(400).json({ message: 'Username ed email sono obbligatori' })
    }
    
    // Check if username or email already exists (excluding current user)
    const checkQuery = `
      SELECT id FROM users 
      WHERE (username = ? OR email = ?) AND id != ?
    `
    
    const [existingUsers] = await db.execute(checkQuery, [username, email, userId])
    
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Username o email già in uso' })
    }
    
    // Update user profile
    const updateQuery = `
      UPDATE users 
      SET username = ?, email = ?, updated_at = NOW()
      WHERE id = ?
    `
    
    await db.execute(updateQuery, [username, email, userId])
    
    res.json({ message: 'Profilo aggiornato con successo' })
    
  } catch (error) {
    console.error('Errore nell\'aggiornamento del profilo:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Change password
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { currentPassword, newPassword } = req.body
    
    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Password attuale e nuova password sono obbligatorie' })
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'La nuova password deve essere di almeno 6 caratteri' })
    }
    
    // Get current password hash
    const userQuery = 'SELECT password FROM users WHERE id = ?'
    const [userRows] = await db.execute(userQuery, [userId])
    
    if (userRows.length === 0) {
      return res.status(404).json({ message: 'Utente non trovato' })
    }
    
    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, userRows[0].password)
    
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Password attuale non corretta' })
    }
    
    // Hash new password
    const saltRounds = 10
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds)
    
    // Update password
    const updateQuery = `
      UPDATE users 
      SET password = ?, updated_at = NOW()
      WHERE id = ?
    `
    
    await db.execute(updateQuery, [hashedNewPassword, userId])
    
    res.json({ message: 'Password cambiata con successo' })
    
  } catch (error) {
    console.error('Errore nel cambio password:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    
    // Get detailed statistics
    const statsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM player_buildings WHERE player_id = ?) as total_buildings,
        (SELECT COUNT(*) FROM player_troops WHERE player_id = ?) as total_troops,
        (SELECT COUNT(*) FROM player_mercenaries WHERE player_id = ?) as total_mercenaries,
        (SELECT COUNT(*) FROM player_magical_beasts WHERE player_id = ?) as total_magical_beasts,
        (SELECT SUM(quantity) FROM player_resources WHERE player_id = ?) as total_resources,
        (SELECT COUNT(*) FROM research_progress WHERE player_id = ?) as completed_research
    `
    
    const [statsRows] = await db.execute(statsQuery, [userId, userId, userId, userId, userId, userId])
    
    // Get resource breakdown
    const resourcesQuery = `
      SELECT 
        r.name,
        pr.quantity
      FROM player_resources pr
      JOIN resources r ON pr.resource_id = r.id
      WHERE pr.player_id = ?
      ORDER BY pr.quantity DESC
    `
    
    const [resourcesRows] = await db.execute(resourcesQuery, [userId])
    
    // Get building breakdown
    const buildingsQuery = `
      SELECT 
        b.name,
        COUNT(*) as count,
        AVG(pb.level) as avg_level
      FROM player_buildings pb
      JOIN buildings b ON pb.building_id = b.id
      WHERE pb.player_id = ?
      GROUP BY b.id, b.name
      ORDER BY count DESC
    `
    
    const [buildingsRows] = await db.execute(buildingsQuery, [userId])
    
    res.json({
      overview: statsRows[0],
      resources: resourcesRows,
      buildings: buildingsRows
    })
    
  } catch (error) {
    console.error('Errore nel caricamento delle statistiche:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Get user achievements (placeholder)
router.get('/achievements', authenticateToken, async (req, res) => {
  try {
    // This is a placeholder - achievements system would need to be implemented
    const achievements = [
      {
        id: 1,
        name: 'Primo Edificio',
        description: 'Costruisci il tuo primo edificio',
        icon: '🏗️',
        unlocked: true,
        unlocked_at: new Date()
      },
      {
        id: 2,
        name: 'Comandante',
        description: 'Addestra 10 truppe',
        icon: '⚔️',
        unlocked: false,
        unlocked_at: null
      },
      {
        id: 3,
        name: 'Ricercatore',
        description: 'Completa 5 ricerche',
        icon: '🔬',
        unlocked: false,
        unlocked_at: null
      }
    ]
    
    res.json({ achievements })
    
  } catch (error) {
    console.error('Errore nel caricamento degli achievement:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Get user history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    
    // Get recent activities (this would need proper activity logging system)
    const historyQuery = `
      SELECT 
        'building' as type,
        b.name as item_name,
        pb.level,
        pb.created_at as timestamp
      FROM player_buildings pb
      JOIN buildings b ON pb.building_id = b.id
      WHERE pb.player_id = ?
      
      UNION ALL
      
      SELECT 
        'troop' as type,
        t.name as item_name,
        pt.quantity as level,
        pt.created_at as timestamp
      FROM player_troops pt
      JOIN troops t ON pt.troop_id = t.id
      WHERE pt.player_id = ?
      
      ORDER BY timestamp DESC
      LIMIT 50
    `
    
    const [historyRows] = await db.execute(historyQuery, [userId, userId])
    
    res.json({ history: historyRows })
    
  } catch (error) {
    console.error('Errore nel caricamento della cronologia:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Delete user account
router.delete('/delete', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    
    // Start transaction
    await db.beginTransaction()
    
    try {
      // Delete all user-related data
      await db.execute('DELETE FROM player_resources WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM player_buildings WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM player_troops WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM player_mercenaries WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM player_magical_beasts WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM research_progress WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM construction_queue WHERE player_id = ?', [userId])
      await db.execute('DELETE FROM troop_training_queue WHERE player_id = ?', [userId])
      
      // Finally delete the user
      await db.execute('DELETE FROM users WHERE id = ?', [userId])
      
      await db.commit()
      
      res.json({ message: 'Account eliminato con successo' })
      
    } catch (error) {
      await db.rollback()
      throw error
    }
    
  } catch (error) {
    console.error('Errore nell\'eliminazione dell\'account:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

// Export user data
router.get('/export', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    
    // Get all user data
    const userData = {}
    
    // User profile
    const userQuery = 'SELECT id, username, email, created_at, last_login FROM users WHERE id = ?'
    const [userRows] = await db.execute(userQuery, [userId])
    userData.profile = userRows[0]
    
    // Resources
    const resourcesQuery = `
      SELECT r.name, pr.quantity
      FROM player_resources pr
      JOIN resources r ON pr.resource_id = r.id
      WHERE pr.player_id = ?
    `
    const [resourcesRows] = await db.execute(resourcesQuery, [userId])
    userData.resources = resourcesRows
    
    // Buildings
    const buildingsQuery = `
      SELECT b.name, pb.level, pb.created_at
      FROM player_buildings pb
      JOIN buildings b ON pb.building_id = b.id
      WHERE pb.player_id = ?
    `
    const [buildingsRows] = await db.execute(buildingsQuery, [userId])
    userData.buildings = buildingsRows
    
    // Troops
    const troopsQuery = `
      SELECT t.name, pt.quantity, pt.created_at
      FROM player_troops pt
      JOIN troops t ON pt.troop_id = t.id
      WHERE pt.player_id = ?
    `
    const [troopsRows] = await db.execute(troopsQuery, [userId])
    userData.troops = troopsRows
    
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', 'attachment; filename=user_data.json')
    res.json(userData)
    
  } catch (error) {
    console.error('Errore nell\'esportazione dei dati:', error)
    res.status(500).json({ message: 'Errore interno del server' })
  }
})

export default router