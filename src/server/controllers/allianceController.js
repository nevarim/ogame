const { Alliance, AllianceMember, AllianceInvitation, AllianceApplication, Player } = require('../models');
const { sequelize, Op } = require('../config/database');

class AllianceController {
  // Ottenere tutte le alleanze con paginazione
  static async getAlliances(req, res) {
    try {
      const { page = 1, limit = 20, search = '', sortBy = 'total_points', sortOrder = 'DESC' } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = search ? {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { tag: { [Op.like]: `%${search}%` } }
        ]
      } : {};

      const { count, rows: alliances } = await Alliance.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Player,
            as: 'leader',
            attributes: ['id', 'username']
          }
        ],
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        success: true,
        data: {
          alliances,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(count / limit),
            totalItems: count,
            itemsPerPage: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero alleanze:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottenere dettagli di un'alleanza specifica
  static async getAllianceDetails(req, res) {
    try {
      const { id } = req.params;
      const playerId = req.user.id;

      const alliance = await Alliance.findByPk(id, {
        include: [
          {
            model: Player,
            as: 'leader',
            attributes: ['id', 'username', 'level']
          },
          {
            model: AllianceMember,
            as: 'members',
            include: [
              {
                model: Player,
                as: 'player',
                attributes: ['id', 'username', 'level', 'last_login']
              }
            ],
            order: [['role', 'ASC'], ['contribution_points', 'DESC']]
          }
        ]
      });

      if (!alliance) {
        return res.status(404).json({
          success: false,
          message: 'Alleanza non trovata'
        });
      }

      // Verifica se il giocatore è membro dell'alleanza
      const isMember = alliance.members.some(member => member.player_id === playerId);
      const memberData = isMember ? alliance.members.find(member => member.player_id === playerId) : null;

      res.json({
        success: true,
        data: {
          alliance,
          isMember,
          memberData
        }
      });
    } catch (error) {
      console.error('Errore nel recupero dettagli alleanza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Creare una nuova alleanza
  static async createAlliance(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { name, tag, description, is_open = false, max_members = 50, required_level = 1 } = req.body;
      const playerId = req.user.id;

      // Verifica che il giocatore non sia già in un'alleanza
      const existingMembership = await AllianceMember.findOne({
        where: { player_id: playerId }
      });

      if (existingMembership) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Sei già membro di un\'alleanza'
        });
      }

      // Verifica che nome e tag non esistano già
      const existingAlliance = await Alliance.findOne({
        where: {
          [Op.or]: [
            { name },
            { tag: tag.toUpperCase() }
          ]
        }
      });

      if (existingAlliance) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Nome o tag dell\'alleanza già esistente'
        });
      }

      // Crea l'alleanza
      const alliance = await Alliance.create({
        name,
        tag: tag.toUpperCase(),
        description,
        leader_id: playerId,
        is_open,
        max_members,
        required_level
      }, { transaction });

      // Aggiungi il creatore come leader
      await AllianceMember.create({
        alliance_id: alliance.id,
        player_id: playerId,
        role: 'leader',
        can_invite: true,
        can_kick: true,
        can_manage_diplomacy: true,
        can_access_treasury: true
      }, { transaction });

      await transaction.commit();

      res.status(201).json({
        success: true,
        message: 'Alleanza creata con successo',
        data: alliance
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nella creazione alleanza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Inviare un invito
  static async sendInvitation(req, res) {
    try {
      const { allianceId, playerId, message } = req.body;
      const inviterId = req.user.id;

      // Verifica che l'invitante abbia i permessi
      const inviterMember = await AllianceMember.findOne({
        where: {
          alliance_id: allianceId,
          player_id: inviterId,
          can_invite: true
        }
      });

      if (!inviterMember) {
        return res.status(403).json({
          success: false,
          message: 'Non hai i permessi per inviare inviti'
        });
      }

      // Verifica che il giocatore target non sia già in un'alleanza
      const existingMembership = await AllianceMember.findOne({
        where: { player_id: playerId }
      });

      if (existingMembership) {
        return res.status(400).json({
          success: false,
          message: 'Il giocatore è già membro di un\'alleanza'
        });
      }

      // Verifica che non esista già un invito pendente
      const existingInvitation = await AllianceInvitation.findOne({
        where: {
          alliance_id: allianceId,
          player_id: playerId,
          status: 'pending'
        }
      });

      if (existingInvitation) {
        return res.status(400).json({
          success: false,
          message: 'Invito già inviato a questo giocatore'
        });
      }

      const invitation = await AllianceInvitation.create({
        alliance_id: allianceId,
        player_id: playerId,
        invited_by: inviterId,
        message
      });

      res.status(201).json({
        success: true,
        message: 'Invito inviato con successo',
        data: invitation
      });
    } catch (error) {
      console.error('Errore nell\'invio invito:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Rispondere a un invito
  static async respondToInvitation(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { invitationId, response } = req.body; // response: 'accept' o 'decline'
      const playerId = req.user.id;

      const invitation = await AllianceInvitation.findOne({
        where: {
          id: invitationId,
          player_id: playerId,
          status: 'pending'
        },
        include: [
          {
            model: Alliance,
            as: 'alliance'
          }
        ]
      });

      if (!invitation) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Invito non trovato o già processato'
        });
      }

      // Verifica scadenza
      if (new Date() > invitation.expires_at) {
        await invitation.update({
          status: 'expired',
          responded_at: new Date()
        }, { transaction });
        
        await transaction.commit();
        return res.status(400).json({
          success: false,
          message: 'Invito scaduto'
        });
      }

      if (response === 'accept') {
        // Verifica che il giocatore non sia già in un'alleanza
        const existingMembership = await AllianceMember.findOne({
          where: { player_id: playerId }
        });

        if (existingMembership) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Sei già membro di un\'alleanza'
          });
        }

        // Aggiungi il giocatore all'alleanza
        await AllianceMember.create({
          alliance_id: invitation.alliance_id,
          player_id: playerId,
          role: 'member'
        }, { transaction });

        // Aggiorna il conteggio membri
        await Alliance.increment('total_members', {
          where: { id: invitation.alliance_id },
          transaction
        });
      }

      // Aggiorna lo stato dell'invito
      await invitation.update({
        status: response === 'accept' ? 'accepted' : 'declined',
        responded_at: new Date()
      }, { transaction });

      await transaction.commit();

      res.json({
        success: true,
        message: response === 'accept' ? 'Invito accettato' : 'Invito rifiutato'
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nella risposta all\'invito:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottenere gli inviti del giocatore
  static async getPlayerInvitations(req, res) {
    try {
      const playerId = req.user.id;
      const { status = 'pending' } = req.query;

      const invitations = await AllianceInvitation.findAll({
        where: {
          player_id: playerId,
          status
        },
        include: [
          {
            model: Alliance,
            as: 'alliance',
            attributes: ['id', 'name', 'tag', 'description']
          },
          {
            model: Player,
            as: 'inviter',
            attributes: ['id', 'username']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: invitations
      });
    } catch (error) {
      console.error('Errore nel recupero inviti:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Lasciare l'alleanza
  static async leaveAlliance(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const playerId = req.user.id;

      const membership = await AllianceMember.findOne({
        where: { player_id: playerId },
        include: [
          {
            model: Alliance,
            as: 'alliance'
          }
        ]
      });

      if (!membership) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Non sei membro di alcuna alleanza'
        });
      }

      // Il leader non può lasciare l'alleanza senza trasferire la leadership
      if (membership.role === 'leader') {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Come leader devi trasferire la leadership prima di lasciare l\'alleanza'
        });
      }

      // Rimuovi il membro
      await membership.destroy({ transaction });

      // Aggiorna il conteggio membri
      await Alliance.decrement('total_members', {
        where: { id: membership.alliance_id },
        transaction
      });

      await transaction.commit();

      res.json({
        success: true,
        message: 'Hai lasciato l\'alleanza con successo'
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nell\'uscita dall\'alleanza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Fare domanda per entrare in un'alleanza
  static async applyToAlliance(req, res) {
    try {
      const { allianceId, message } = req.body;
      const playerId = req.user.id;

      // Verifica che il giocatore non sia già in un'alleanza
      const existingMembership = await AllianceMember.findOne({
        where: { player_id: playerId }
      });

      if (existingMembership) {
        return res.status(400).json({
          success: false,
          message: 'Sei già membro di un\'alleanza'
        });
      }

      // Verifica che non esista già una domanda pendente
      const existingApplication = await AllianceApplication.findOne({
        where: {
          alliance_id: allianceId,
          player_id: playerId,
          status: 'pending'
        }
      });

      if (existingApplication) {
        return res.status(400).json({
          success: false,
          message: 'Hai già una domanda pendente per questa alleanza'
        });
      }

      const application = await AllianceApplication.create({
        alliance_id: allianceId,
        player_id: playerId,
        message
      });

      res.status(201).json({
        success: true,
        message: 'Domanda inviata con successo',
        data: application
      });
    } catch (error) {
      console.error('Errore nell\'invio domanda:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottenere le domande del giocatore
  static async getPlayerApplications(req, res) {
    try {
      const playerId = req.user.id;
      const { status = 'pending' } = req.query;

      const applications = await AllianceApplication.findAll({
        where: {
          player_id: playerId,
          status
        },
        include: [
          {
            model: Alliance,
            as: 'alliance',
            attributes: ['id', 'name', 'tag', 'description']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: applications
      });
    } catch (error) {
      console.error('Errore nel recupero domande:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Recensire una domanda (solo per officer e leader)
  static async reviewApplication(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { applicationId, decision } = req.body; // decision: 'accept' o 'decline'
      const reviewerId = req.user.id;

      const application = await AllianceApplication.findByPk(applicationId, {
        include: [
          {
            model: Alliance,
            as: 'alliance'
          }
        ]
      });

      if (!application) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Domanda non trovata'
        });
      }

      // Verifica che il reviewer abbia i permessi
      const reviewerMember = await AllianceMember.findOne({
        where: {
          alliance_id: application.alliance_id,
          player_id: reviewerId,
          [Op.or]: [
            { role: 'leader' },
            { role: 'officer', can_invite: true }
          ]
        }
      });

      if (!reviewerMember) {
        await transaction.rollback();
        return res.status(403).json({
          success: false,
          message: 'Non hai i permessi per recensire domande'
        });
      }

      if (decision === 'accept') {
        // Verifica che il giocatore non sia già in un'alleanza
        const existingMembership = await AllianceMember.findOne({
          where: { player_id: application.player_id }
        });

        if (existingMembership) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Il giocatore è già membro di un\'alleanza'
          });
        }

        // Aggiungi il giocatore all'alleanza
        await AllianceMember.create({
          alliance_id: application.alliance_id,
          player_id: application.player_id,
          role: 'member'
        }, { transaction });

        // Aggiorna il conteggio membri
        await Alliance.increment('total_members', {
          where: { id: application.alliance_id },
          transaction
        });
      }

      // Aggiorna lo stato della domanda
      await application.update({
        status: decision === 'accept' ? 'accepted' : 'declined',
        reviewed_at: new Date(),
        reviewed_by: reviewerId
      }, { transaction });

      await transaction.commit();

      res.json({
        success: true,
        message: decision === 'accept' ? 'Domanda accettata' : 'Domanda rifiutata'
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nella recensione domanda:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Espellere un membro
  static async kickMember(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { memberId } = req.body;
      const kickerId = req.user.id;

      const member = await AllianceMember.findByPk(memberId);
      if (!member) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Membro non trovato'
        });
      }

      // Verifica permessi del kicker
      const kickerMember = await AllianceMember.findOne({
        where: {
          alliance_id: member.alliance_id,
          player_id: kickerId,
          can_kick: true
        }
      });

      if (!kickerMember) {
        await transaction.rollback();
        return res.status(403).json({
          success: false,
          message: 'Non hai i permessi per espellere membri'
        });
      }

      // Non si può espellere se stessi o il leader
      if (member.player_id === kickerId || member.role === 'leader') {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Non puoi espellere questo membro'
        });
      }

      await member.destroy({ transaction });
      
      // Aggiorna il conteggio membri
      await Alliance.decrement('total_members', {
        where: { id: member.alliance_id },
        transaction
      });

      await transaction.commit();

      res.json({
        success: true,
        message: 'Membro espulso con successo'
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nell\'espulsione membro:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Promuovere un membro
  static async promoteMember(req, res) {
    try {
      const { memberId, newRole } = req.body;
      const promoterId = req.user.id;

      const member = await AllianceMember.findByPk(memberId);
      if (!member) {
        return res.status(404).json({
          success: false,
          message: 'Membro non trovato'
        });
      }

      // Solo il leader può promuovere
      const promoterMember = await AllianceMember.findOne({
        where: {
          alliance_id: member.alliance_id,
          player_id: promoterId,
          role: 'leader'
        }
      });

      if (!promoterMember) {
        return res.status(403).json({
          success: false,
          message: 'Solo il leader può promuovere membri'
        });
      }

      const roleHierarchy = { 'recruit': 1, 'member': 2, 'officer': 3, 'leader': 4 };
      if (roleHierarchy[newRole] <= roleHierarchy[member.role]) {
        return res.status(400).json({
          success: false,
          message: 'Non puoi promuovere a un ruolo uguale o inferiore'
        });
      }

      // Imposta permessi basati sul ruolo
      const permissions = {
        officer: {
          can_invite: true,
          can_kick: true,
          can_manage_diplomacy: false,
          can_access_treasury: true
        },
        member: {
          can_invite: false,
          can_kick: false,
          can_manage_diplomacy: false,
          can_access_treasury: false
        }
      };

      await member.update({
        role: newRole,
        ...permissions[newRole]
      });

      res.json({
        success: true,
        message: 'Membro promosso con successo'
      });
    } catch (error) {
      console.error('Errore nella promozione membro:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Retrocedere un membro
  static async demoteMember(req, res) {
    try {
      const { memberId, newRole } = req.body;
      const demoterId = req.user.id;

      const member = await AllianceMember.findByPk(memberId);
      if (!member) {
        return res.status(404).json({
          success: false,
          message: 'Membro non trovato'
        });
      }

      // Solo il leader può retrocedere
      const demoterMember = await AllianceMember.findOne({
        where: {
          alliance_id: member.alliance_id,
          player_id: demoterId,
          role: 'leader'
        }
      });

      if (!demoterMember) {
        return res.status(403).json({
          success: false,
          message: 'Solo il leader può retrocedere membri'
        });
      }

      const roleHierarchy = { 'recruit': 1, 'member': 2, 'officer': 3, 'leader': 4 };
      if (roleHierarchy[newRole] >= roleHierarchy[member.role]) {
        return res.status(400).json({
          success: false,
          message: 'Non puoi retrocedere a un ruolo uguale o superiore'
        });
      }

      // Imposta permessi basati sul ruolo
      const permissions = {
        recruit: {
          can_invite: false,
          can_kick: false,
          can_manage_diplomacy: false,
          can_access_treasury: false
        },
        member: {
          can_invite: false,
          can_kick: false,
          can_manage_diplomacy: false,
          can_access_treasury: false
        }
      };

      await member.update({
        role: newRole,
        ...permissions[newRole]
      });

      res.json({
        success: true,
        message: 'Membro retrocesso con successo'
      });
    } catch (error) {
      console.error('Errore nella retrocessione membro:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Aggiornare permessi membro
  static async updateMemberPermissions(req, res) {
    try {
      const { memberId, permissions } = req.body;
      const updaterId = req.user.id;

      const member = await AllianceMember.findByPk(memberId);
      if (!member) {
        return res.status(404).json({
          success: false,
          message: 'Membro non trovato'
        });
      }

      // Solo il leader può aggiornare permessi
      const updaterMember = await AllianceMember.findOne({
        where: {
          alliance_id: member.alliance_id,
          player_id: updaterId,
          role: 'leader'
        }
      });

      if (!updaterMember) {
        return res.status(403).json({
          success: false,
          message: 'Solo il leader può aggiornare i permessi'
        });
      }

      await member.update(permissions);

      res.json({
        success: true,
        message: 'Permessi aggiornati con successo'
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento permessi:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Aggiornare impostazioni alleanza
  static async updateAllianceSettings(req, res) {
    try {
      const { id } = req.params;
      const { name, tag, description, is_open, max_members, required_level } = req.body;
      const updaterId = req.user.id;

      const alliance = await Alliance.findByPk(id);
      if (!alliance) {
        return res.status(404).json({
          success: false,
          message: 'Alleanza non trovata'
        });
      }

      // Solo il leader può aggiornare le impostazioni
      if (alliance.leader_id !== updaterId) {
        return res.status(403).json({
          success: false,
          message: 'Solo il leader può aggiornare le impostazioni'
        });
      }

      await alliance.update({
        name,
        tag: tag?.toUpperCase(),
        description,
        is_open,
        max_members,
        required_level
      });

      res.json({
        success: true,
        message: 'Impostazioni aggiornate con successo',
        data: alliance
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento impostazioni:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Sciogliere l'alleanza
  static async disbandAlliance(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const disbanderId = req.user.id;

      const alliance = await Alliance.findByPk(id);
      if (!alliance) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Alleanza non trovata'
        });
      }

      // Solo il leader può sciogliere l'alleanza
      if (alliance.leader_id !== disbanderId) {
        await transaction.rollback();
        return res.status(403).json({
          success: false,
          message: 'Solo il leader può sciogliere l\'alleanza'
        });
      }

      // Rimuovi tutti i membri
      await AllianceMember.destroy({
        where: { alliance_id: id },
        transaction
      });

      // Rimuovi l'alleanza
      await alliance.destroy({ transaction });

      await transaction.commit();

      res.json({
        success: true,
        message: 'Alleanza sciolta con successo'
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nello scioglimento alleanza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Trasferire la leadership
  static async transferLeadership(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { newLeaderId } = req.body;
      const currentLeaderId = req.user.id;

      const alliance = await Alliance.findByPk(id);
      if (!alliance) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Alleanza non trovata'
        });
      }

      // Solo il leader attuale può trasferire la leadership
      if (alliance.leader_id !== currentLeaderId) {
        await transaction.rollback();
        return res.status(403).json({
          success: false,
          message: 'Solo il leader attuale può trasferire la leadership'
        });
      }

      // Verifica che il nuovo leader sia membro dell'alleanza
      const newLeaderMember = await AllianceMember.findOne({
        where: {
          alliance_id: id,
          player_id: newLeaderId
        }
      });

      if (!newLeaderMember) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Il nuovo leader deve essere membro dell\'alleanza'
        });
      }

      // Aggiorna l'alleanza
      await alliance.update({
        leader_id: newLeaderId
      }, { transaction });

      // Aggiorna i ruoli
      await AllianceMember.update(
        {
          role: 'member',
          can_invite: false,
          can_kick: false,
          can_manage_diplomacy: false,
          can_access_treasury: false
        },
        {
          where: {
            alliance_id: id,
            player_id: currentLeaderId
          },
          transaction
        }
      );

      await AllianceMember.update(
        {
          role: 'leader',
          can_invite: true,
          can_kick: true,
          can_manage_diplomacy: true,
          can_access_treasury: true
        },
        {
          where: {
            alliance_id: id,
            player_id: newLeaderId
          },
          transaction
        }
      );

      await transaction.commit();

      res.json({
        success: true,
        message: 'Leadership trasferita con successo'
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nel trasferimento leadership:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
}

module.exports = AllianceController;