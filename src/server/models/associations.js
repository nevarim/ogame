const Resource = require('./Resource');
const PlayerResource = require('./PlayerResource');
const Player = require('./Player');

// Associazione tra Resource e PlayerResource
Resource.hasMany(PlayerResource, { 
  foreignKey: 'resource_id',
  as: 'playerResources'
});
PlayerResource.belongsTo(Resource, { 
  foreignKey: 'resource_id',
  as: 'resource'
});

// Associazione tra Player e PlayerResource
Player.hasMany(PlayerResource, { 
  foreignKey: 'player_id',
  as: 'resources'
});
PlayerResource.belongsTo(Player, { 
  foreignKey: 'player_id',
  as: 'player'
});

module.exports = {
  Resource,
  PlayerResource,
  Player
};