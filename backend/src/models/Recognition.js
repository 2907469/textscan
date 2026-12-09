const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Recognition = sequelize.define('Recognition', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    imageId: { type: DataTypes.UUID, allowNull: false },
    languageCode: {
      type: DataTypes.STRING(8), allowNull: false, defaultValue: 'rus+eng',
    },
    text: { type: DataTypes.TEXT, defaultValue: '' },
    confidence: { type: DataTypes.REAL },
    status: {
      type: DataTypes.ENUM('processing', 'done', 'failed'), defaultValue: 'processing',
    },
    durationMs: { type: DataTypes.INTEGER },
  }, { tableName: 'recognitions', underscored: true, indexes: [{ fields: ['image_id'] }] });
  return Recognition;
};
