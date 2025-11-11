const express = require('express');
const router = express.Router();
const AllianceController = require('../controllers/allianceController');
const authMiddleware = require('../middleware/authMiddleware');

// Middleware di autenticazione per tutte le rotte
router.use(authMiddleware);

// Rotte pubbliche (per giocatori autenticati)
router.get('/', AllianceController.getAlliances);
router.get('/:id', AllianceController.getAllianceDetails);

// Gestione alleanze
router.post('/create', AllianceController.createAlliance);
router.post('/leave', AllianceController.leaveAlliance);

// Gestione inviti
router.post('/invite', AllianceController.sendInvitation);
router.post('/invite/respond', AllianceController.respondToInvitation);
router.get('/invitations/my', AllianceController.getPlayerInvitations);

// Gestione applicazioni
router.post('/apply', AllianceController.applyToAlliance);
router.get('/applications/my', AllianceController.getPlayerApplications);
router.post('/applications/review', AllianceController.reviewApplication);

// Gestione membri (solo per officer e leader)
router.post('/members/kick', AllianceController.kickMember);
router.post('/members/promote', AllianceController.promoteMember);
router.post('/members/demote', AllianceController.demoteMember);
router.post('/members/permissions', AllianceController.updateMemberPermissions);

// Gestione alleanza (solo per leader)
router.put('/:id/settings', AllianceController.updateAllianceSettings);
router.delete('/:id', AllianceController.disbandAlliance);
router.post('/:id/transfer-leadership', AllianceController.transferLeadership);

module.exports = router;