const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Collection = sequelize.define('Collection', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false },
    color: { type: DataTypes.STRING(16), allowNull: false, defaultValue: '#2563eb' },
    description: { type: DataTypes.STRING(255), defaultValue: '' },
  }, { tableName: 'collections', underscored: true });
  return Collection;
};
