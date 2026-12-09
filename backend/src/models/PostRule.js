const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PostRule = sequelize.define('PostRule', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING(100), allowNull: false },
    pattern: { type: DataTypes.STRING(255), allowNull: false },
    replacement: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    isRegex: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { tableName: 'post_rules', underscored: true });
  return PostRule;
};
