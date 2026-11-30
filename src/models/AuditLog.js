const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('AuditLog', {
  id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.UUID },
  action: { type: DataTypes.STRING(64), allowNull: false },
}, { tableName: 'audit_logs', underscored: true, updatedAt: false });
