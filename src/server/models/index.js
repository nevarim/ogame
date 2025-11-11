import { sequelize } from '../config/database.js';

// Importazione di tutti i modelli
import Player from './Player.js';
import Building from './Building.js';
import Resource from './Resource.js';
import Race from './Race.js';
import Research from './Research.js';
import ResearchCost from './ResearchCost.js';
import Troop from './Troop.js';
import PlayerResource from './PlayerResource.js';
import MagicalBeast from './MagicalBeast.js';
import MagicalBeastsResourceCost from './MagicalBeastsResourceCost.js';
import MagicalBeastsMaintenanceCost from './MagicalBeastsMaintenanceCost.js';
import PlayerMagicalBeast from './PlayerMagicalBeast.js';
import PlayerTroop from './PlayerTroop.js';
import PlayerResearch from './PlayerResearch.js';
import PlayerBuilding from './PlayerBuilding.js';
import City from './City.js';
import TroopTrainingCost from './TroopTrainingCost.js';
import Region from './Region.js';
import Territory from './Territory.js';
import Settlement from './Settlement.js';
import Expedition from './Expedition.js';
import TerritoryConnection from './TerritoryConnection.js';
import MarketOffer from './MarketOffer.js';
import MarketTransaction from './MarketTransaction.js';
import MercenaryTroop from './MercenaryTroop.js';
import MercenaryTroopResourceCost from './MercenaryTroopResourceCost.js';
import PlayerMercenaryTroop from './PlayerMercenaryTroop.js';
import Alliance from './Alliance.js';
import AllianceMember from './AllianceMember.js';
import AllianceInvitation from './AllianceInvitation.js';
import AllianceApplication from './AllianceApplication.js';
import AllianceChat from './AllianceChat.js';
import PrivateConversation from './PrivateConversation.js';
import PrivateMessage from './PrivateMessage.js';
import PlayerBlock from './PlayerBlock.js';
import Leaderboard from './Leaderboard.js';

// Oggetto contenente tutti i modelli
const models = {
  Player,
  Building,
  Resource,
  Race,
  Research,
  ResearchCost,
  Troop,
  PlayerResource,
  MagicalBeast,
  MagicalBeastsResourceCost,
  MagicalBeastsMaintenanceCost,
  PlayerMagicalBeast,
  PlayerTroop,
  PlayerResearch,
  PlayerBuilding,
  City,
  TroopTrainingCost,
  Region,
  Territory,
  Settlement,
  Expedition,
  TerritoryConnection,
  MarketOffer,
  MarketTransaction,
  MercenaryTroop,
  MercenaryTroopResourceCost,
  PlayerMercenaryTroop,
  Alliance,
  AllianceMember,
  AllianceInvitation,
  AllianceApplication,
  AllianceChat,
  PrivateConversation,
  PrivateMessage,
  PlayerBlock,
  Leaderboard,
  sequelize
};

// Definizione delle associazioni
Object.values(models).forEach(model => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

// Esportazione dei modelli
export {
  Player,
  Building,
  Resource,
  Race,
  Research,
  ResearchCost,
  Troop,
  PlayerResource,
  MagicalBeast,
  MagicalBeastsResourceCost,
  MagicalBeastsMaintenanceCost,
  PlayerMagicalBeast,
  PlayerTroop,
  PlayerResearch,
  PlayerBuilding,
  City,
  TroopTrainingCost,
  Region,
  Territory,
  Settlement,
  Expedition,
  TerritoryConnection,
  MarketOffer,
  MarketTransaction,
  MercenaryTroop,
  MercenaryTroopResourceCost,
  PlayerMercenaryTroop,
  Alliance,
  AllianceMember,
  AllianceInvitation,
  AllianceApplication,
  AllianceChat,
  PrivateConversation,
  PrivateMessage,
  PlayerBlock,
  Leaderboard,
  sequelize
};

export default models;