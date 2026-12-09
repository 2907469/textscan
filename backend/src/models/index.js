const sequelize = require('../config/db');

const User = require('./User')(sequelize);
const Collection = require('./Collection')(sequelize);
const Image = require('./Image')(sequelize);
const Recognition = require('./Recognition')(sequelize);
const Language = require('./Language')(sequelize);
const PostRule = require('./PostRule')(sequelize);
const AuditLog = require('./AuditLog')(sequelize);

User.hasMany(Collection, { foreignKey: 'userId', onDelete: 'CASCADE' });
Collection.belongsTo(User, { foreignKey: 'userId' });

Collection.hasMany(Image, { foreignKey: 'collectionId', onDelete: 'SET NULL' });
Image.belongsTo(Collection, { foreignKey: 'collectionId', as: 'collection' });

User.hasMany(Image, { foreignKey: 'userId', onDelete: 'CASCADE' });
Image.belongsTo(User, { foreignKey: 'userId' });

Image.hasOne(Recognition, { foreignKey: 'imageId', as: 'recognition', onDelete: 'CASCADE' });
Recognition.belongsTo(Image, { foreignKey: 'imageId', as: 'image', onDelete: 'CASCADE' });

Language.hasMany(Recognition, { foreignKey: 'languageCode', sourceKey: 'code' });
Recognition.belongsTo(Language, { foreignKey: 'languageCode', targetKey: 'code' });

User.hasMany(PostRule, { foreignKey: 'userId', onDelete: 'CASCADE' });
PostRule.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(AuditLog, { foreignKey: 'userId', onDelete: 'SET NULL' });
AuditLog.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Collection, Image, Recognition, Language, PostRule, AuditLog };
