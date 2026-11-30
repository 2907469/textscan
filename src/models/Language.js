const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Language', {
  code: { type: DataTypes.STRING(8), primaryKey: true },
  name: { type: DataTypes.STRING(64), allowNull: false },
}, { tableName: 'languages', underscored: true, timestamps: false });
