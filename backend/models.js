// models.js
const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

// SQLite quick setup (for speed). To use MySQL/Postgres later change dialect and connection.
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false
});

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.TEXT },
  role: { type: DataTypes.ENUM('admin','user','store_owner'), defaultValue: 'user' }
});

const Store = sequelize.define('Store', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
});

const Rating = sequelize.define('Rating', {
  score: { type: DataTypes.INTEGER, allowNull: false, validate: { min:1, max:5 }},
  comment: { type: DataTypes.TEXT }
});

// relations
User.hasMany(Rating, { foreignKey: 'userId' });
Rating.belongsTo(User, { foreignKey: 'userId' });

Store.hasMany(Rating, { foreignKey: 'storeId' });
Rating.belongsTo(Store, { foreignKey: 'storeId' });

Store.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' }); // owner is a user

module.exports = { sequelize, User, Store, Rating };
